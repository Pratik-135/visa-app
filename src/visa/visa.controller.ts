import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import {
  CUI,
  CurrentUser,
} from 'src/user-management/decorator/current-user.decorator';
import { JwtGuard } from 'src/user-management/guard';
import { ListBySourceAndDestinationDto, ListVisaDto } from './dto';
import { CreateVisaDto } from './dto/create-visa.dto';
import { UpdateVisaDto } from './dto/update-visa.dto';
import { VisaService } from './visa.service';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { ROUTE_PERMS } from 'src/constants/perms';

@ApiTags('Visa')
@ApiBearerAuth('JWT')
@Controller('visa')
export class VisaController {
  constructor(private readonly visaService: VisaService) {}

  @HttpCode(HttpStatus.OK)
  @Post()
  @UseGuards(JwtGuard, PermissionGuard)
  @Permissions(ROUTE_PERMS.VISA.CREATE)
  create(@Body() dto: CreateVisaDto, @CurrentUser() cu: CUI) {
    dto.createdBy = cu.uuid;
    return this.visaService.create(dto);
  }

  @Get()
  findAll(@Query() query: ListVisaDto) {
    return this.visaService.findAll(query);
  }

  @Get('/destinations/:sourceCountry')
  findDestCountries(@Param('sourceCountry') sourceCountry: string) {
    return this.visaService.listDestinationsBySource(sourceCountry);
  }

  @Get('/country')
  findByCountry(@Query() dto: ListBySourceAndDestinationDto) {
    return this.visaService.listBySourceAndDestination(dto);
  }

  @Get(':uuid')
  @ApiParam({ name: 'uuid' })
  findOne(@Param('uuid') uuid: string) {
    return this.visaService.findOne(uuid);
  }

  @UseGuards(JwtGuard, PermissionGuard)
  @Patch(':uuid')
  @ApiParam({ name: 'uuid' })
  @Permissions(ROUTE_PERMS.VISA.UPDATE)
  update(@Param('uuid') uuid: string, @Body() dto: UpdateVisaDto) {
    return this.visaService.update(uuid, dto);
  }

  @UseGuards(JwtGuard, PermissionGuard)
  @Delete(':uuid')
  @ApiParam({ name: 'uuid' })
  @Permissions(ROUTE_PERMS.VISA.DELETE)
  delete(@Param('uuid') uuid: string) {
    return this.visaService.softDelete(uuid);
  }
}
