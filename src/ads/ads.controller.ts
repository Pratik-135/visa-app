import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AdsService } from './ads.service';
import { CreateAdDto, FilterAdDto, UpdateAdDto } from './dto';
import { ROUTE_PERMS } from 'src/constants/perms';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import { JwtGuard } from 'src/user-management/guard';

@Controller('display')
export class AdsController {
  constructor(private readonly adsService: AdsService) {}

  @Get()
  findAll(@Query() filter: FilterAdDto) {
    console.log('Received filter:', filter);
    console.log('kkk');
    return this.adsService.findAll(filter);
  }

  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @UseGuards(JwtGuard, PermissionGuard)
  @Post()
  create(@Body() createAdDto: CreateAdDto) {
    console.log('data', createAdDto);
    return this.adsService.create(createAdDto);
  }

  @Get(':uuid')
  findOne(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return this.adsService.findOne(uuid);
  }

  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @UseGuards(JwtGuard, PermissionGuard)
  @Patch(':uuid')
  update(
    @Param('uuid', ParseUUIDPipe) uuid: string,
    @Body() updateAdDto: UpdateAdDto,
  ) {
    return this.adsService.update(uuid, updateAdDto);
  }

  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @UseGuards(JwtGuard, PermissionGuard)
  @Patch('toggle/:uuid')
  toggleActive(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return this.adsService.toggleActive(uuid);
  }

  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @UseGuards(JwtGuard, PermissionGuard)
  @Delete(':uuid')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('uuid', ParseUUIDPipe) uuid: string) {
    return this.adsService.remove(uuid);
  }
}
