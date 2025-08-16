import { Module } from '@nestjs/common';
import { EwalletService } from './ewallet.service';
import { EwalletController } from './ewallet.controller';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { CountryService } from 'src/country/country.service';

@Module({
  controllers: [EwalletController],
  providers: [
    PrismaService,
    EwalletService,
    EwalletBalanceSerivce,
    CountryService,
  ],
})
export class EwalletModule {}
