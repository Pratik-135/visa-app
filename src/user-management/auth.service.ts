import { InjectQueue } from '@nestjs/bull';
import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Queue } from 'bull';
import { PrismaService } from 'src/app-prisma/prisma.service';
import {
  LOGIN_SERVICE_ENUM,
  QUEUE_JOB_OPTIONS,
  TXN_EMAIL_QUEUE,
} from 'src/constants';
import { JOBS } from 'src/constants/events';
import { UsersService } from 'src/users/users.service';
import { GoogleLoginDto, LoginDto, OtpDto } from './dto';
import { RoleService } from './role.service';
import { ILoggedInUser } from 'src/types';

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRY_TIME = process.env.JWT_EXPIRY_TIME;
const GOOGLE_PROFILE_URL =
  'https://www.googleapis.com/oauth2/v1/userinfo?access_token=';

@Injectable()
export class AuthService {
  constructor(
    private jwt: JwtService,
    private userService: UsersService,
    private prisma: PrismaService,
    private roleService: RoleService,
    @InjectQueue(TXN_EMAIL_QUEUE) private queue: Queue,
  ) {}

  generateOtp() {
    return Math.floor(100000 + Math.random() * 900000);
  }

  // TODO: Make this function more secure
  generateChallenge(length = 32) {
    const characters =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let randomString = '';

    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * characters.length);
      randomString += characters[randomIndex];
    }

    return randomString;
  }

  generateRandomPhoneNumber() {
    return Math.floor(Date.now() / 1000) % 10000000000;
  }

  async googleLogin(dto: GoogleLoginDto) {
    const { googleToken } = dto;
    const googleUser = await this.fetchGoogleUserDetails(googleToken);
    const exist = await this.userService.getByUsernameAndService(
      googleUser.email,
      LOGIN_SERVICE_ENUM.GMAIL,
    );
    if (exist) {
      console.log('Existing User:', exist);
      const roleData = await this.roleService.getRoleById(exist.roleId);
      if (!roleData) throw new Error('Role not found for the user');
      const token = await this.signToken(
        exist.id,
        exist.username,
        roleData.name,
      );
      const currentUser: ILoggedInUser = {
        id: exist.id,
        uuid: exist.uuid,
        name: exist.name,
        email: exist.email,
        username: exist.username,
        gender: exist.gender,
        phone: exist.phone,
        roleId: exist.roleId,
        role: roleData.name,
        extras: exist.extras,
        perms: roleData.permissions,
      };
      return this.loggedInUser(token.accessToken, currentUser);
    }
    console.log('New User:', googleUser);
    const role = await this.roleService.upsertUserRole();
    const userPayload = {
      name: googleUser.name,
      email: googleUser.email,
      username: googleUser.email,
      service: LOGIN_SERVICE_ENUM.GMAIL,
      roleId: role.id,
      extras: {
        googleId: googleUser.id,
        profilePic: googleUser.picture,
      },
    };
    const user = await this.userService.upsertUsingUsername(userPayload);
    const token = await this.signToken(user.id, user.username, role.name);
    const currentUser: ILoggedInUser = {
      id: user.id,
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      username: user.username,
      gender: user.gender,
      phone: user.phone,
      roleId: user.roleId,
      role: role.name,
      extras: user.extras,
      perms: role.permissions,
    };
    return this.loggedInUser(token.accessToken, currentUser);
  }

  async fetchGoogleUserDetails(googleToken: string) {
    const response = await fetch(`${GOOGLE_PROFILE_URL}${googleToken}`, {
      headers: {
        Authorization: `Bearer ${googleToken}`,
        Accept: 'application/json',
      },
    });
    const json = await response.json();
    return json;
  }

  async sendOtp(dto: OtpDto) {
    const user = await this.userService.getByUsernameAndService(
      dto.authAddress,
      dto.service,
    );
    if (!user) throw new Error('User not found!');
    const otp = this.generateOtp().toString();
    const challenge = this.generateChallenge();

    const row = await this.userService.updateOtpAndChallenge(
      dto.authAddress,
      otp,
      challenge,
    );

    this.queue.add(
      JOBS.EMAIL.SEND_OTP,
      {
        email: user.email,
        name: user.name,
        otp,
      },
      QUEUE_JOB_OPTIONS,
    );
    return {
      id: row.id,
      challenge,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.userService.getByUsername(dto.username);
    if (!user) throw new Error('User not found!');
    const otpMatch = user.otp === dto.otp;
    if (!otpMatch) throw new Error('Invalid OTP!');
    const challengeMatch = user.challenge === dto.challenge;
    if (!challengeMatch) throw new Error('Invalid challenge!');
    const role = await this.roleService.getRoleById(user.roleId);
    const token = await this.signToken(user.id, dto.username, role.name);
    const currentUser: ILoggedInUser = {
      id: user.id,
      uuid: user.uuid,
      name: user.name,
      email: user.email,
      username: user.username,
      gender: user.gender,
      phone: user.phone,
      roleId: user.roleId,
      role: role.name,
      extras: user.extras,
      perms: role.permissions,
    };
    return this.loggedInUser(token.accessToken, currentUser);
  }

  async loggedInUser(accessToken: string, user: ILoggedInUser) {
    return {
      accessToken: accessToken,
      user,
    };
  }

  async signToken(
    userId: number,
    username: string,
    role: string,
  ): Promise<{ accessToken: string }> {
    const payload = {
      sub: userId,
      username,
      role,
    };

    const token = await this.jwt.signAsync(payload, {
      expiresIn: JWT_EXPIRY_TIME,
      secret: JWT_SECRET,
    });

    return {
      accessToken: token,
    };
  }
}
