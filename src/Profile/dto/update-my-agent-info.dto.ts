import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UpdateMyAgentInfoDto {
  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'XYZ Travels', required: false })
  companyName?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: '123-456-7890', required: false })
  officeContact?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'xyz@mail.com', required: false })
  officeEmail?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ example: 'Kathmandu, Nepal', required: false })
  officeAddress?: string;
}
