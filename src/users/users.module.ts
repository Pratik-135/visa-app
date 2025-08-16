import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { CountryService } from 'src/country/country.service';

@Module({
  controllers: [UsersController],
  providers: [
    UsersService,
    PrismaService,
    EwalletBalanceSerivce,
    CountryService,
  ],
})
export class UsersModule {}
