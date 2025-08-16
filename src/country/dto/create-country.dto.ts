import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateCountryDto {
  @IsString()
  @ApiProperty({
    example: 'Nepal',
  })
  name: string;

  @IsString()
  @ApiProperty({
    example: 'NPR',
  })
  currency: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'NPL',
  })
  isoCode?: string;

  @IsUUID()
  @IsOptional()
  @ApiProperty({ example: '' })
  createdBy?: string;
}
