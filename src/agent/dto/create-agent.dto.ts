import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class CreateAgentDto {
  @IsString()
  @ApiProperty({
    example: 'XYZ Travels',
  })
  companyName: string;

  @IsString()
  @ApiProperty({
    example: '123-456-7890',
  })
  officeContact: string;

  @IsString()
  @ApiProperty({
    example: 'xyz@mail.com',
  })
  officeEmail: string;

  @IsString()
  @ApiProperty({
    example: 'Kathmandu, Nepal',
  })
  officeAddress: string;

  @IsString()
  @ApiProperty({
    example: 'abc-123',
  })
  companyRegistration: string;

  @IsString()
  @ApiProperty({
    example: '123-456-789',
  })
  trnNumber: string;

  @IsString()
  @IsOptional()
  @ApiProperty({
    example: 'https://example.com/image.jpg',
  })
  companyLogo?: string;

  isVerified?: boolean;
  userId?: string;
}
