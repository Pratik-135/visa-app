import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsEnum,
  IsUUID,
  IsObject,
} from 'class-validator';

export enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  OTHER = 'OTHER',
}

export class UpdateProfileDto {
  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsEnum(Gender)
  gender?: Gender;

  @IsOptional()
  @IsUUID()
  @ApiProperty({
    description:
      'Country ID. Can only be set once and cannot be modified if already set. Only available if user does not have a country assigned in the database.',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  countryId?: string;

  @IsObject()
  @IsOptional()
  @ApiProperty({ example: { location: 'Dang' } })
  extras?: Record<string, any>;
}
