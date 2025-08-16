import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString } from 'class-validator';

export * from './create-visa-package.dto';
export * from './update-visa-package.dto';

export class ListRelatedPackagesDto {
  @IsString()
  @ApiProperty({
    required: true,
  })
  visaPackageId: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 1 })
  page?: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 10 })
  perPage?: number;
}

export class ListMyBookingsDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
  })
  userId?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 1 })
  page?: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 10 })
  perPage?: number;
}

export class HomeListTourPackageDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: '',
  })
  search?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: '',
  })
  country?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: '',
  })
  type?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 1 })
  page?: number;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 10 })
  perPage?: number;
}
