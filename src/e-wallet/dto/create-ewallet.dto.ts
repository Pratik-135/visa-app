import { IsUUID, IsString, IsBoolean, IsNumber, IsOptional } from 'class-validator';

export class CreateEwalletDto {
  @IsString()
  transactionId: string;

  @IsNumber()
  amount: number;

  @IsString()
  method: string;

  @IsString()
  type?: string; // 'credit' or 'debit'

  @IsUUID()
  userId: string;

  @IsUUID()
  createdById: string;

  @IsUUID()
  @IsOptional()
  verifiedById?: string;

  @IsBoolean()
  @IsOptional()
  isVerified?: boolean;
}
