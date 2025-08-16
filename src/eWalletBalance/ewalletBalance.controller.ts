import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { EwalletBalanceSerivce } from './ewalletBalance.service';
import { JwtGuard } from 'src/user-management/guard/jwt.guard';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { ROUTE_PERMS } from 'src/constants/perms';

@Controller('ewallet-balance')
@ApiTags('E-Wallet Balance')
@UseGuards(JwtGuard)
export class EwalletBalanceController {
  constructor(private readonly ewalletBalanceService: EwalletBalanceSerivce) {}

  @Get()
  @ApiOperation({ summary: 'Get all e-wallet balances' })
  @ApiResponse({ status: 200, description: 'List of all e-wallet balances' })
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  findAll() {
    return this.ewalletBalanceService.findAll();
  }

}
