import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './strategy';
import { UsersService } from 'src/users/users.service';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { PassportModule } from '@nestjs/passport';
import { RoleService } from './role.service';
import { RoleController } from './role.controller';
import { BullModule } from '@nestjs/bull';
import { TXN_EMAIL_QUEUE } from 'src/constants';
import { EwalletBalanceSerivce } from 'src/eWalletBalance/ewalletBalance.service';
import { CountryService } from 'src/country/country.service';

@Module({
  imports: [
    JwtModule.register({}),
    PassportModule,
    BullModule.registerQueue({
      name: TXN_EMAIL_QUEUE,
    }),
  ],
  controllers: [AuthController, RoleController],
  providers: [
    AuthService,
    JwtStrategy,
    UsersService,
    RoleService,
    PrismaService,
    EwalletBalanceSerivce,
    CountryService,
  ],
})
export class AuthModule {}
