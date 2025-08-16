import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEmail,
  IsEnum,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { GENDER_ENUM, LOGIN_SERVICE_ENUM } from 'src/constants';

export class CreateUserDto {
  @IsString()
  @ApiProperty({
    example: 'binod@mailinator.com',
    description: 'User email or phone number',
  })
  username: string;

  @IsString()
  @ApiProperty({
    example: 'Binod Chaudhary',
  })
  name: string;

  @IsEmail()
  @ApiProperty({
    example: 'binod@mailinator.com',
  })
  email: string;

  @IsNumber()
  @ApiProperty({ example: 1 })
  roleId: number;

  @IsString()
  @IsEnum(GENDER_ENUM)
  @IsOptional()
  @ApiProperty({ example: 'MALE' })
  gender?: GENDER_ENUM;

  @IsString()
  @IsEnum(LOGIN_SERVICE_ENUM)
  @IsOptional()
  @ApiProperty({ example: 'EMAIL' })
  service?: LOGIN_SERVICE_ENUM;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: '9843789000' })
  phone?: string;

  @IsObject()
  @IsOptional()
  @ApiProperty({ example: { location: 'Dang' } })
  extras?: Record<string, any>;
}

export class AssignRoleDto {
  @IsNumber()
  @ApiProperty({ example: 1 })
  roleId: number;

  @IsUUID()
  @ApiProperty({ example: '' })
  userId: string;
}

export class VerifyAgentRoleDto {
  @IsUUID()
  @ApiProperty({ example: '' })
  userId: string;
}

export class AddPermsDto {
  @IsNumber()
  @ApiProperty({ example: 1 })
  roleId: number;

  @IsArray()
  @ApiProperty({ example: ['user_read'] })
  permissions: string[];
}
