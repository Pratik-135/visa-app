import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Delete,
  ParseIntPipe,
} from '@nestjs/common';
import { EwalletService } from './ewallet.service';
import { CreateEwalletDto } from './dto';
import { JwtGuard } from 'src/user-management/guard';
import { ROUTE_PERMS } from 'src/constants/perms';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';

@Controller('ewallets')
@UseGuards(JwtGuard, PermissionGuard)
export class EwalletController {
  constructor(private readonly ewalletService: EwalletService) {}

  @Post()
  @Permissions(ROUTE_PERMS.EWALLET.CREATE)
  create(@Body() dto: CreateEwalletDto) {
    return this.ewalletService.create(dto);
  }

  @Get()
  @Permissions(ROUTE_PERMS.EWALLET.READ)
  findAll() {
    return this.ewalletService.findAll();
  }

  @Get(':id')
  @Permissions(ROUTE_PERMS.EWALLET.READ)
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.ewalletService.findOne(id);
  }

  @Patch('verify/:uuid')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  verifyTransaction(
    @Param('uuid') uuid: string,
    @Body('verifiedById') verifiedById: string,
  ) {
    return this.ewalletService.verifyTransaction(uuid, verifiedById);
  }

  @Delete(':id')
  @Permissions(ROUTE_PERMS.EWALLET.DELETE)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.ewalletService.remove(id);
  }
}
