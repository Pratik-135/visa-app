import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { LOGIN_SERVICE_ENUM } from 'src/constants';

export class OtpDto {
  @ApiProperty({ example: 'binod@mailinator.com' })
  @IsString()
  @IsNotEmpty()
  authAddress: string;

  @ApiProperty({ example: 'EMAIL' })
  @IsString()
  @IsNotEmpty()
  @IsEnum(LOGIN_SERVICE_ENUM)
  service: LOGIN_SERVICE_ENUM;
}

export class GoogleLoginDto {
  @ApiProperty({ example: 'abcd12345' })
  @IsString()
  @IsNotEmpty()
  googleToken: string;
}

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: 'binod@mailinator.com',
  })
  username: string;

  @ApiProperty({ example: '832517' })
  @IsString()
  @IsNotEmpty()
  otp: string;

  @ApiProperty({
    example: 'a1b2c3d4e5f6g7h8i9j0',
  })
  @IsString()
  @IsNotEmpty()
  challenge: string;
}

export class AddRoleDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    example: 'User',
  })
  name: string;

  @ApiProperty({ example: ['public_read'] })
  @IsArray()
  @IsNotEmpty()
  permissions: string[];
}
