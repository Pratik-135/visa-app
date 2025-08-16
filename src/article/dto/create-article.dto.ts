import { ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class CreateArticleDto {
  @IsString()
  @ApiProperty({
    example: 'This is a sample article ',
  })
  title: string;

  @IsString()
  @ApiProperty({
    example: 'This is the content of the article.',
  })
  content: string;

  @IsUUID()
  @IsOptional()
  @ApiProperty({ example: '', required: false })
  authorId?: string;

  @IsString()
  @ApiProperty({
    example: 'This is article summary',
  })
  excerpt: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'https://example.com/image.jpg',
  })
  imageUrl?: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'title-of-the-article',
    required: false,
  })
  slug?: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({
    example: true,
    required: false,
  })
  published?: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({
    example: 'Nepal',
    required: false,
  })
  country?: string;

  @IsOptional()
  @IsString({ each: true })
  @ApiProperty({
    example: ['tech', 'travel'],
    required: false,
  })
  categories?: string[];
}
