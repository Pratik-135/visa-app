import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { AddRoleDto, GoogleLoginDto, LoginDto, OtpDto } from './dto';
import { RoleService } from './role.service';

@Controller('auth')
@ApiTags('Auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private roleService: RoleService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Post('get-otp')
  sendOtp(@Body() dto: OtpDto) {
    return this.authService.sendOtp(dto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('google-login')
  googleLogin(@Body() dto: GoogleLoginDto) {
    return this.authService.googleLogin(dto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('role')
  addRole(@Body() dto: AddRoleDto) {
    return this.roleService.addRole(dto);
  }
}
