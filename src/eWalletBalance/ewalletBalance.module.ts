import { Module } from '@nestjs/common';
import { EwalletBalanceController } from './ewalletBalance.controller';
import { EwalletBalanceSerivce } from './ewalletBalance.service';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { CountryService } from 'src/country/country.service';

@Module({
  controllers: [EwalletBalanceController],
  providers: [EwalletBalanceSerivce, PrismaService, CountryService],
  exports: [EwalletBalanceSerivce],
})
export class EwalletBalanceModule {}