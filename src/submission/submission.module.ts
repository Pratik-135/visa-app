import { Module } from '@nestjs/common';
import { SubmissionController } from './submission.controller';
import { SubmissionService } from './submission.service';
import { AuditLogService } from 'src/audit.logs.service';
import { BullModule } from '@nestjs/bull';
import { TXN_EMAIL_QUEUE } from 'src/constants';
import { UsersService } from 'src/users/users.service';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { TransactionService } from 'src/transaction/transaction.service';
import { CountryService } from 'src/country/country.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: TXN_EMAIL_QUEUE,
    }),
  ],
  controllers: [SubmissionController],
  providers: [
    SubmissionService,
    AuditLogService,
    UsersService,
    EwalletBalanceSerivce,
    TransactionService,
    CountryService,
  ],
})
export class SubmissionModule {}
