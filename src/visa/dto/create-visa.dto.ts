import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';
import { VISA_TYPE_ENUM } from 'src/constants';

export class CreateVisaDto {
  @IsString()
  @ApiProperty({
    example: 'Visit visa',
  })
  name: string;

  @IsString()
  @ApiProperty({
    example: 'NPR',
  })
  currency: string;

  @IsString()
  @ApiProperty({
    example: 'Nepal',
  })
  sourceCountry: string;

  @IsString()
  @ApiProperty({
    example: 'Thailand',
  })
  destinationCountry: string;

  @IsNumber()
  @ApiProperty({ example: 1 })
  price: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 500, required: false })
  agentPrice?: number;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 30 })
  visaValidDays: number;

  @IsString()
  @IsEnum(VISA_TYPE_ENUM)
  @IsOptional()
  @ApiProperty({ example: 'NORMAL' })
  type?: VISA_TYPE_ENUM;

  @IsArray()
  @IsOptional()
  @ApiProperty({ example: ['Bank Statement', 'National ID'] })
  requiredDocs?: string[];

  @IsUUID()
  @IsOptional()
  @ApiProperty({ example: '' })
  createdBy?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ example: '' })
  notes?: string;
}
