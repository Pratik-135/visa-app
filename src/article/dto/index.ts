import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationDto } from 'src/common/common.dto';

export class BlogArticleDto extends PaginationDto {
  @ApiProperty({ required: false, example: true })
  @IsOptional()
  published?: boolean;

  @ApiProperty({
    required: false,
    example: 'technology',
    description: 'Filter articles by a single category',
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    required: false,
    example: 'Nepal',
    description: 'Country filter',
  })
  @IsOptional()
  @IsString()
  country?: string;
}
