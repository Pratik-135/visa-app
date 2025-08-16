import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class ListSubmissionDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: 'Ram Thapa',
  })
  name?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: 'Ram Thapa',
  })
  submittedByName?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: '9813123456',
  })
  phone?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: '',
  })
  status?: string;

  @IsString()
  @IsOptional()
  @IsIn(['paid', 'unpaid', ''], {
    message: 'isPaid must be either "paid" or "unpaid"',
  })
  @ApiProperty({
    required: false,
    example: 'paid',
    description: 'Filter by payment status: "paid" or "unpaid"',
  })
  isPaid?: string;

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

export class ListMySubmissionDto {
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
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ required: false, example: 10 })
  perPage?: number;
}
