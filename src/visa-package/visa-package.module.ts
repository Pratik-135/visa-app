import { Module } from '@nestjs/common';
import { VisaPackageService } from './visa-package.service';
import { VisaPackageController } from './visa-package.controller';
import { CountryService } from 'src/country/country.service';
import { BullModule } from '@nestjs/bull';
import { TXN_EMAIL_QUEUE } from 'src/constants';
import { UsersService } from 'src/users/users.service';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { TransactionService } from 'src/transaction/transaction.service';

@Module({
  imports: [
    BullModule.registerQueue({
      name: TXN_EMAIL_QUEUE,
    }),
  ],
  controllers: [VisaPackageController],
  providers: [
    VisaPackageService,
    CountryService,
    UsersService,
    EwalletBalanceSerivce,
    TransactionService,
  ],
})
export class VisaPackageModule {}
