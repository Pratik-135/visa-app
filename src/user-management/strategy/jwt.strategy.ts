import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { IJWTPayload } from 'src/types';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET,
    });
  }

  // Valid user is appended to req.user
  async validate(payload: IJWTPayload) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        uuid: true,
        name: true,
        gender: true,
        phone: true,
        username: true,
        email: true,
        roleId: true,
      },
    });
    const role = await this.prisma.role.findUnique({
      where: { id: user.roleId },
    });
    const currentUser = { ...user, perms: role.permissions };
    return currentUser;
  }
}
