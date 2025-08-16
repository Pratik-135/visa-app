import { Controller, Get, Patch, Body, UseGuards } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { JwtGuard } from 'src/user-management/guard';
import {
  CurrentUser,
  CUI,
} from 'src/user-management/decorator/current-user.decorator';
import { UpdateAgentDto } from 'src/agent/dto/update-agent.dto';
import { AgentService } from 'src/agent/agent.service';

@Controller('profile')
@UseGuards(JwtGuard)
export class ProfileController {
  constructor(
    private readonly profileService: ProfileService,
    private readonly agentService: AgentService,
  ) {}

  @Get('me')
  getMyProfile(@CurrentUser() user: CUI) {
    console.log('getMyProfile', user);
    return this.profileService.getUser(user.uuid);
  }

  @Patch('me')
  updateMyProfile(@CurrentUser() user: CUI, @Body() payload: UpdateProfileDto) {
    console.log('updateMyProfile', user, payload);
    return this.profileService.updateProfile(user.uuid, payload);
  }

  @Patch('agent')
  updateAgent(@CurrentUser() user: CUI, @Body() dto: UpdateAgentDto) {
    return this.profileService.updateAgentInfo(user.uuid, dto);
  }
}
