import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AddPermsDto } from 'src/users/dto';
import { RoleService } from './role.service';
import { JwtGuard } from './guard';
import { PermissionGuard } from './guard/permission/permission.guard';
import { Permissions } from './guard/permission/permission.decorator';
import { ROUTE_PERMS } from 'src/constants/perms';

@Controller('roles')
@ApiTags('Role')
@UseGuards(JwtGuard, PermissionGuard)
@ApiBearerAuth('JWT')
export class RoleController {
  constructor(private roleService: RoleService) {}

  @HttpCode(HttpStatus.OK)
  @Patch('permission')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  addPerms(@Body() dto: AddPermsDto) {
    return this.roleService.addPermsById(dto);
  }
}
