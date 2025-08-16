import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UUID } from 'crypto';
import {
  CUI,
  CurrentUser,
} from 'src/user-management/decorator/current-user.decorator';
import { JwtGuard } from 'src/user-management/guard';
import {
  AssignRoleDto,
  CreateUserDto,
  UpdateUserDto,
  VerifyAgentRoleDto,
} from './dto';
import { UsersService } from './users.service';
import { PaginationDto } from 'src/common/common.dto';
import { ROUTE_PERMS } from 'src/constants/perms';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';

@ApiTags('User')
@Controller('users')
@UseGuards(JwtGuard, PermissionGuard)
@ApiBearerAuth('JWT')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  create(@Body() dto: CreateUserDto) {
    return this.usersService.create(dto);
  }

  @Post('assign-role')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  assignRole(@Body() dto: AssignRoleDto) {
    return this.usersService.assignRoleToUser(dto);
  }

  @Post('verify-agent')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  verifyAgent(@Body() dto: VerifyAgentRoleDto) {
    return this.usersService.verifyAgentRole(dto);
  }

  @HttpCode(HttpStatus.OK)
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @Get('roles')
  listRoles(): unknown {
    return this.usersService.listRoles();
  }

  @HttpCode(HttpStatus.OK)
  @Permissions(ROUTE_PERMS.USERS.READ)
  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.usersService.findAll(query);
  }

  @HttpCode(HttpStatus.OK)
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @Get('me')
  getMe(@CurrentUser() cu: CUI) {
    return this.usersService.getMe(cu.uuid as UUID);
  }

  @Get(':uuid')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  findOne(@Param('uuid') uuid: UUID) {
    return this.usersService.findOne(uuid);
  }

  @Patch(':uuid')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  update(@Param('uuid') uuid: UUID, @Body() payload: UpdateUserDto) {
    return this.usersService.update(uuid, payload);
  }
}
