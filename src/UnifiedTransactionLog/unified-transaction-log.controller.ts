import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { UnifiedTransactionLogService } from './unified-transaction-log.service';
import { JwtGuard } from 'src/user-management/guard';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import { ROUTE_PERMS } from 'src/constants/perms';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';

@UseGuards(JwtGuard, PermissionGuard)
@Controller('unified-transaction-logs')
@ApiBearerAuth('JWT')
@ApiTags('Unified Transaction Logs')
export class UnifiedTransactionLogController {
  constructor(private readonly service: UnifiedTransactionLogService) {}

  @Get()
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @ApiOperation({ summary: 'Get all unified transactions (VISA, TOUR, TOPUP)' })
  async findAllUnified() {
    return this.service.findAllUnified();
  }

  @Get(':uuid')
  @Permissions(ROUTE_PERMS.TRANSACTION.READ)
  @ApiOperation({ summary: 'Get all transactions for a specific user' })
  async findAllUnifiedByUser(@Param('uuid') uuid: string) {
    return this.service.findAllUnifiedByUserUuid(uuid);
  }
}
