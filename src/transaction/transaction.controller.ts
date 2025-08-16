import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { Request } from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/common/common.dto';
import { JwtGuard } from 'src/user-management/guard';
import { TransactionService } from './transaction.service';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { ROUTE_PERMS } from 'src/constants/perms';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';

@Controller('transactions')
@ApiTags('Transaction')
@ApiBearerAuth('JWT')
@UseGuards(JwtGuard, PermissionGuard)
export class TransactionController {
  constructor(private readonly txnService: TransactionService) {}

  @Get()
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  findAll(@Query() query: PaginationDto) {
    return this.txnService.findAll(query);
  }

  @Get('customer')
  @Permissions(ROUTE_PERMS.TRANSACTION.READ)
  findMyTransactions(@Request() req, @Query() query: PaginationDto) {
    const customerId = req.user.customerId; // Make sure customerId is in JWT payload
    return this.txnService.findAll(query, customerId);
  }

  @Get(':uuid')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @ApiParam({ name: 'uuid' })
  findOne(@Param('uuid') uuid: string) {
    return this.txnService.findOne(uuid);
  }
}
