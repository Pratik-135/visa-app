import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class ListVisaDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: 'Visit visa',
  })
  search?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: 'Thailand',
  })
  country?: string;

  @IsOptional()
  @IsString()
  sortBy?: 'asc' | 'desc';

  @IsOptional()
  @IsString()
  sortField?: string;

  @IsOptional()
  @IsString()
  sourceCountry?: string;

  @IsOptional()
  @IsString()
  destinationCountry?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 1 })
  page?: number;

  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ required: false, example: 10 })
  perPage?: number;
}

export class ListBySourceAndDestinationDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    example: 'Dubai',
  })
  sourceCountry: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    required: false,
    example: 'Dubai',
  })
  destinationCountry: string;
}
