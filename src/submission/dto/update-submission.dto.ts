import { PartialType } from '@nestjs/mapped-types';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { CreateSubmissionDto } from './create-submission.dto';
import { SUBMISSION_STATUS_ENUM } from 'src/constants';

export class UpdateSubmissionDto extends PartialType(CreateSubmissionDto) {
  @IsString()
  @IsEnum(SUBMISSION_STATUS_ENUM)
  @IsOptional()
  @ApiProperty({
    example: 'PENDING',
  })
  status?: SUBMISSION_STATUS_ENUM;
}
