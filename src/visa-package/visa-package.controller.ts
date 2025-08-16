import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  Res,
} from '@nestjs/common';
import { VisaPackageService } from './visa-package.service';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import {
  CreateVisaPackageDto,
  HomeListTourPackageDto,
  ListMyBookingsDto,
  ListRelatedPackagesDto,
  UpdateVisaPackageDto,
} from './dto';
import { PaginationDto, TourBookingDto } from 'src/common/common.dto';
import {
  CUI,
  CurrentUser,
} from 'src/user-management/decorator/current-user.decorator';
import { JwtGuard } from 'src/user-management/guard';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { ROUTE_PERMS } from 'src/constants/perms';
import { GeneratePaymentUrlDto } from 'src/submission/dto';
import { Response } from 'express';
import { WalletPaymentDto } from 'src/submission/dto';

// Tour Package Module
@Controller('visa-package')
@ApiTags('Visa Tour Package')
@ApiBearerAuth('JWT')
export class VisaPackageController {
  constructor(private readonly visaPackageService: VisaPackageService) {}

  @Post()
  @Permissions(ROUTE_PERMS.VISA.CREATE)
  @UseGuards(JwtGuard, PermissionGuard)
  create(@Body() dto: CreateVisaPackageDto, @CurrentUser() cu: CUI) {
    dto.createdBy = cu.uuid;
    return this.visaPackageService.create(dto);
  }

  @Get('me')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @UseGuards(JwtGuard, PermissionGuard)
  myBookings(@Query() query: ListMyBookingsDto, @CurrentUser() cu: CUI) {
    query.userId = cu.uuid;
    return this.visaPackageService.findMyBookings(query);
  }

  @Get('bookings')
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  @UseGuards(JwtGuard, PermissionGuard)
  findBookings(@Query() query: PaginationDto) {
    return this.visaPackageService.listBookings(query);
  }

  @Get('related')
  findRelatedPackages(@Query() query: ListRelatedPackagesDto) {
    return this.visaPackageService.relatedVisaPackages(query);
  }

  @Post('book')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @UseGuards(JwtGuard, PermissionGuard)
  bookPackage(@Body() dto: TourBookingDto, @CurrentUser() cu: CUI) {
    dto.bookedBy = cu.uuid;
    return this.visaPackageService.bookTourPackage(dto, cu);
  }

  @Post('checkout')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @UseGuards(JwtGuard, PermissionGuard)
  generateStripePaymentUrl(
    @Body() dto: GeneratePaymentUrlDto,
    @CurrentUser() cu: CUI,
  ) {
    dto.currentUserId = cu.uuid;
    return this.visaPackageService.getCheckoutUrl(dto, cu);
  }

  @Post('wallet-payment')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @UseGuards(JwtGuard, PermissionGuard)
  walletPayment(@Body() dto: WalletPaymentDto, @CurrentUser() cu: CUI) {
    return this.visaPackageService.walletPayment(dto, cu);
  }

  @Post('wallet-checkout')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @UseGuards(JwtGuard, PermissionGuard)
  walletCheckout(@Body() dto: WalletPaymentDto, @CurrentUser() cu: CUI) {
    return this.visaPackageService.walletPayment(dto, cu);
  }

  @Post('nabil-webhook')
  processNabilWebhookData(@Body() dto: any, @Res() res: Response) {
    return this.visaPackageService.processNabilWebhookData(dto, res);
  }

  @Get('view/:slug')
  @ApiParam({ name: 'slug' })
  viewBySlug(@Param('slug') slug: string) {
    return this.visaPackageService.getBySlug(slug);
  }

  @Get()
  findAll(@Query() query: HomeListTourPackageDto) {
    return this.visaPackageService.findAll(query);
  }

  @Get(':uuid')
  @ApiParam({ name: 'uuid' })
  findOne(@Param('uuid') uuid: string) {
    return this.visaPackageService.findOne(uuid);
  }

  @Patch(':uuid')
  @UseGuards(JwtGuard, PermissionGuard)
  @Permissions(ROUTE_PERMS.VISA.UPDATE)
  update(@Param('uuid') uuid: string, @Body() dto: UpdateVisaPackageDto) {
    return this.visaPackageService.update(uuid, dto);
  }

  @Delete(':uuid')
  @UseGuards(JwtGuard, PermissionGuard)
  @Permissions(ROUTE_PERMS.VISA.DELETE)
  remove(@Param('uuid') uuid: string) {
    return this.visaPackageService.toggleSoftDelete(uuid);
  }
}
