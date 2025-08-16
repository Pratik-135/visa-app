import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';



export class CreateUserVisaApplicationDto {
  @IsUUID()
  @ApiProperty({ example: '20b2b440-7686-4f03-90df-57e11ae3fd57', description: 'User UUID' })
  userId: string;

  @IsString()
 
  @ApiProperty({ example: 'NORMAL' })
  type?: string;

  @IsString()
  goingto: string;

  @IsString()
  @ApiProperty({ example: 'Nepal', description: 'Nationality of the applicant' })
  nationality: string;
} 