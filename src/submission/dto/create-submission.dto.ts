import { ApiProperty } from '@nestjs/swagger';
import { IsDate, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { GENDER_ENUM, SUBMISSION_STATUS_ENUM } from 'src/constants';

export class CreateSubmissionDto {
  @IsString()
  @IsOptional()
  intent?: string;

  @IsString()
  @ApiProperty({
    example: 'Ram',
  })
  firstName: string;

  @IsString()
  @ApiProperty({
    example: 'Magar',
  })
  lastName: string;

  @IsString()
  @ApiProperty({
    example: 'Nepal',
  })
  applyingFrom: string;

  @IsString()
  @ApiProperty({
    example: 'Indonesia',
  })
  applyingTo: string;

  @IsString()
  @ApiProperty({
    example: '',
  })
  visaId: string;

  @IsString()
  @IsEnum(GENDER_ENUM)
  @ApiProperty({
    example: 'MALE',
  })
  gender: GENDER_ENUM;

  @IsString()
  @IsEnum(SUBMISSION_STATUS_ENUM)
  @ApiProperty({
    example: 'PENDING',
  })
  status: SUBMISSION_STATUS_ENUM;

  @IsString()
  @ApiProperty({
    example: '9813123456',
  })
  phone: string;

  @IsString()
  @ApiProperty({
    example: 'ram@mail.com',
  })
  email: string;

  @IsDate()
  @ApiProperty({
    example: '1990-01-20',
    description: 'YYYY-MM-DD',
  })
  dob: Date;

  @IsString()
  @ApiProperty({
    example: 'Palpa',
  })
  birthPlace: string;

  @IsDate()
  @ApiProperty({
    example: '2010-01-20',
    description: 'YYYY-MM-DD',
  })
  passportIssueDate: Date;

  @IsDate()
  @ApiProperty({
    example: '2020-01-20',
    description: 'YYYY-MM-DD',
  })
  passportExpiryDate: Date;

  @IsString()
  @ApiProperty({
    example: '123-456-789',
  })
  passportNo: string;

  @IsString()
  @ApiProperty({
    example: 'Kathmandu',
  })
  passportIssuedPlace: string;

  @IsString()
  @ApiProperty({
    example: 'Software Engineer',
  })
  occupation: string;

  @IsString()
  @ApiProperty({
    example: 'Computer Science',
  })
  education: string;

  @IsString()
  @ApiProperty({
    example: 'Hari Magar',
  })
  fatherName: string;

  @IsString()
  @ApiProperty({
    example: 'Maya Magar',
  })
  motherName: string;

  @IsString()
  @ApiProperty({
    example: '9823123456',
  })
  emergencyContact: string;

  @IsString()
  @ApiProperty({
    example: 'New Delhi',
  })
  stayAddress: string;

  @IsString()
  @ApiProperty({
    example: '+91983223544',
  })
  stayContactNo: string;

  @IsString()
  @ApiProperty({
    example: 'https://passport-image.com',
  })
  passportImgUrl: string;

  @IsString()
  @ApiProperty({
    example: 'https://photo-image.com',
  })
  photoUrl: string;

  @IsOptional()
  @ApiProperty({
    required: false,
    example: [
      'https://supporting-doc-image1.com',
      'https://supporting-doc-image2.com',
    ],
  })
  supportingDocsUrl?: string[];

  @IsOptional()
  @ApiProperty({
    required: false,
    example: [
      'https://feedback-doc-image1.com',
      'https://feedback-doc-image2.com',
    ],
  })
  feedbackDocsUrl?: string[];

  @IsUUID()
  @IsOptional()
  @ApiProperty({
    required: false,
  })
  submittedBy?: string;
  
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
  })
  remarks?: string;

  @IsString()
  @ApiProperty({
    required: true,
  })
  religion: string;

  @IsString()
  @ApiProperty({
    required: true,
  })
  permanentAddress: string;

  @IsDate()
  @ApiProperty({
    required: true,
    example: '1990-01-20',
    description: 'YYYY-MM-DD',
  })
  arrivalDate: Date;

  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
  })
  reference?: string;

  @IsString()
  @ApiProperty({
    required: true,
  })
  visitReason: string;

  @IsString()
  @ApiProperty({
    required: true,
  })
  comingFrom: string;

  @IsString()
  @ApiProperty({
    required: true,
  })
  maritalStatus: string;


}
