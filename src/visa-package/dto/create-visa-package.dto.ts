import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateVisaPackageDto {
  @IsString()
  @ApiProperty({
    example: 'https://www.example.com/visa-package.jpg',
  })
  featuredImg: string;

  @IsString()
  @ApiProperty({
    example: 'Dubai Tour',
  })
  name: string;

  @IsNumber()
  @ApiProperty({
    example: 100,
  })
  price: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ example: 500, required: false })
  agentPrice?: number;

  @IsNumber()
  @ApiProperty({
    example: 100,
  })
  days: number;

  @IsNumber()
  @ApiProperty({
    example: 100,
  })
  @IsOptional()
  nights?: number;

  @IsString()
  @ApiProperty({
    example: 'This is description',
  })
  description: string;

  @IsUUID()
  @IsOptional()
  @ApiProperty({ example: '' })
  country: string;

  @IsUUID()
  @IsOptional()
  @ApiProperty({ example: '' })
  createdBy: string;

  currency?: string;

  @IsString()
  @IsOptional()
  type?: string;
}