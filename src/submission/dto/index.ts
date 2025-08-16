import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export * from './create-submission.dto';
export * from './update-submission.dto';
export * from './list-submission.dto';

export class UploadFilesDto {
  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  files: any;
}

export class GeneratePaymentUrlDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  submissionId: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  amount?: number;

  @ApiProperty()
  @IsOptional()
  @IsString()
  country?: string;

  approveUrl?: string;
  cancelUrl?: string;
  declineUrl?: string;
  currentUserId?: string;
  // intent?: string;

  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  intent?: string;

  @IsNumber()
  @IsOptional()
  guests?: number;

  @IsString()
  @IsOptional()
  referenceNumber?: string;
}

// export class WalletPaymentDto {

//   @ApiProperty()
//   @IsNumber()
//   @IsNotEmpty()
//   @IsOptional()
//   amount?: number;

//   submissionId: string;
//   uuId?: string;

// }

export class WalletPaymentDto {
  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  amount?: number;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  submissionId: string;

  @IsUUID()
  @IsOptional()
  uuId?: string; // optional UUID, could be used for fallback
}