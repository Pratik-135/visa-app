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
import { CountryService } from './country.service';

import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import { PaginationDto } from 'src/common/common.dto';
import {
  CUI,
  CurrentUser,
} from 'src/user-management/decorator/current-user.decorator';
import { CreateCountryDto, UpdateCountryDto } from './dto';
import { JwtGuard } from 'src/user-management/guard';

@Controller('country')
@ApiTags('Country')
@ApiBearerAuth('JWT')
export class CountryController {
  constructor(private readonly countryService: CountryService) {}

  @Post()
  @UseGuards(JwtGuard)
  create(@Body() dto: CreateCountryDto, @CurrentUser() cu: CUI) {
    dto.createdBy = cu.uuid;
    return this.countryService.create(dto);
  }

  @Get()
  list(@Query() query: PaginationDto) {
    return this.countryService.list(query);
  }

  @Get('all')
  findAll() {
    return this.countryService.findAll();
  }

  @Get('with-visa-packages')
  getCountriesWithVisaPackages() {
    return this.countryService.findCountriesWithVisaPackages();
  }

  @Get(':uuid')
  @ApiParam({ name: 'uuid' })
  findOne(@Param('uuid') uuid: string) {
    return this.countryService.findOne(uuid);
  }

  @Patch(':uuid')
  update(@Param('uuid') uuid: string, @Body() dto: UpdateCountryDto) {
    return this.countryService.update(uuid, dto);
  }
}
