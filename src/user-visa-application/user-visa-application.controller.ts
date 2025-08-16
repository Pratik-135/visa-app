import {
  Body,
  Controller,
  Post,
  Get,
  Patch,
  Param,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { UserVisaApplicationService } from './user-visa-application.service';
import { CreateUserVisaApplicationDto } from './dto';
import { GetUser } from 'src/user-management/decorator/get-user.decorator'
import { JwtGuard } from 'src/user-management/guard';
import { IsBoolean } from 'class-validator';


class ToggleContactedDto {
  @IsBoolean()
  contacted: boolean;
}

@Controller('user-visa-application')
export class UserVisaApplicationController {
  constructor(
    private readonly userVisaApplicationService: UserVisaApplicationService,
  ) {}

  @Post('apply')
  async apply(@Body() dto: CreateUserVisaApplicationDto) {
    return this.userVisaApplicationService.create(dto);
  }

  @Get()
  async findAll() {
    return this.userVisaApplicationService.findAll();
  }

  @UseGuards(JwtGuard)
  @Patch(':uuid/contact')
  async toggleContacted(
    @Param('uuid') uuid: string,
    @Body() body: ToggleContactedDto,
    @GetUser('uuid') contactedByUserUuid: string,
  ) {
    // Validate contacted flag presence
    if (typeof body.contacted !== 'boolean') {
      throw new NotFoundException(
        'Contacted status must be provided as boolean',
      );
    }
    return this.userVisaApplicationService.toggleContacted(
      uuid,
      body.contacted,
      contactedByUserUuid,
    );
  }
}
