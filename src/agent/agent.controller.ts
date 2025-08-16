import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/common/common.dto';
import { ROUTE_PERMS } from 'src/constants/perms';
import { CU, CUI } from 'src/user-management/decorator/current-user.decorator';
import { JwtGuard } from 'src/user-management/guard';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import { AgentService } from './agent.service';
import { AgentVerifyToggleDto, CreateAgentDto, UpdateAgentDto } from './dto';

@ApiTags('Agent')
@Controller('agents')
@UseGuards(JwtGuard, PermissionGuard)
@ApiBearerAuth('JWT')
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @Post()
  create(@Body() dto: CreateAgentDto, @CU() cu: CUI) {
    dto.userId = cu.uuid;
    return this.agentService.create(dto);
  }

  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @Get()
  findAll(@Query() q: PaginationDto) {
    return this.agentService.findAll(q);
  }

  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @Patch('/toggle-verify/:uuid')
  toggleVerification(
    @Param('uuid') uuid: string,
    @Body() dto: AgentVerifyToggleDto,
  ) {
    return this.agentService.toggleVerification(uuid, dto.isVerified);
  }

  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @Get(':uuid')
  findOne(@Param('uuid') uuid: string) {
    return this.agentService.findOne(uuid);
  }

  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @Body() dto: UpdateAgentDto) {
    return this.agentService.update(uuid, dto);
  }
}
