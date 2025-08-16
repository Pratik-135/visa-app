import { ApiProperty } from '@nestjs/swagger';
import { BOOKING_STATUS } from '@prisma/client';
import {
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';
import { TXN_STATUS_ENUM } from 'src/constants/enum';

export class PaginationDto {
  @IsString()
  @IsOptional()
  @ApiProperty({
    required: false,
    example: '',
  })
  search?: string;

  @IsNumber()
  @IsOptional()
  @ApiProperty({ required: false, example: 1 })
  page?: number;

  @IsNumber()
  @IsNotEmpty()
  @IsOptional()
  @ApiProperty({ required: false, example: 10 })
  perPage?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({
    required: false,
    example: 'Nepal',
})
  country?: string;

}

export class CreateAuditLogsDto {
  @IsString()
  @ApiProperty({ example: 'Updated Submission Status' })
  action: string;

  @IsString()
  @ApiProperty({ example: 'submission' })
  targetModel: string;

  @IsString()
  @ApiProperty({ example: 'uuid' })
  createdBy: string;

  @IsOptional()
  @IsObject()
  @ApiProperty({ example: {} })
  data: Record<string, any>;
}

export class StatDto {
  @ApiProperty({
    example: 'GENDER',
    description: 'Name of the stat',
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    example: [
      { id: 'FEMALE', count: 848 },
      { id: 'MALE', count: 1052 },
    ],
    description: 'summary data',
    required: true,
  })
  @IsNotEmpty()
  data: object;

  @ApiProperty({
    example: 'pie_chart',
  })
  @IsOptional()
  @IsString()
  group?: string;
}

export class CreateTransactionDto {
  txnId: string;
  txnSource: string;
  currency: string;
  customerId: string;
  txnAmount: number;
  commisionAmount: number;
  txnFee: number;
  submissionId: string;
  txnData: Record<string, any>;
  status: string;
}

export class CreateAuditLogDto {
  action: string;
  targetModel: string;
  data: Record<string, any>;

  @IsOptional()
  targetId?: string;
  @IsOptional()
  createdBy?: string;
}

export class SendOtpDto {
  email: string;
  name: string;
  otp: string;
}

export class PaymentEmailDto {
  name: string;
  email: string;
}

export class VisaGrantedDto {
  name: string;
  email: string;
}

export class ContactUsDto {
  @IsString()
  @ApiProperty({ example: 'John Doe' })
  name: string;

  @ApiProperty({ example: 'john@mail.com' })
  @IsString()
  email: string;

  @ApiProperty({ example: 'Subject' })
  @IsString()
  subject: string;

  @ApiProperty({ example: 'Message' })
  @IsString()
  message: string;
}

export class TourBookingDto {
  bookedBy: string;

  @IsString()
  @ApiProperty({ example: '' })
  tourPackageId: string;

  txnId: string;
  referenceNumber: string;
  currency: string;
  amount: number;
  txnData?: Record<string, any>;
  paymentMethod: string;
  status: BOOKING_STATUS;
  txnStatus: TXN_STATUS_ENUM;

  @IsString()
  preferredDate?: string;

  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ example: 1 })
  totalGuests: number;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsObject()
  @ApiProperty({
    example: {
      name: 'John Doe',
      email: 'john@mail.com',
      phone: '9841234567',
    },
  })
  guestDetails?: {
    name: string;
    email: string;
    phone: string;
  };
}

export class BookingStatusUpdateDto {
  txnId: string;
  txnData: Record<string, any>;
  txnStatus: TXN_STATUS_ENUM;
  status: BOOKING_STATUS;
  paymentMethod: string;
}
