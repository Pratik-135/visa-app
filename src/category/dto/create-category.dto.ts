import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
export class CreateCategoryDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: 'The name of the category',
    example: 'Travel',
  })
  name: string;

  @IsString()
  @IsOptional()
  slug?: string;
}
