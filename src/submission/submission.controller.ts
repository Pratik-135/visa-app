import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Logger,
} from '@nestjs/common';
import { ApiBearerAuth, ApiParam, ApiTags } from '@nestjs/swagger';
import { ROUTE_PERMS } from 'src/constants/perms';
import {
  CUI,
  CurrentUser,
} from 'src/user-management/decorator/current-user.decorator';
import { JwtGuard } from 'src/user-management/guard';
import { Permissions } from 'src/user-management/guard/permission/permission.decorator';
import { PermissionGuard } from 'src/user-management/guard/permission/permission.guard';
import {
  CreateSubmissionDto,
  GeneratePaymentUrlDto,
  WalletPaymentDto,
  ListMySubmissionDto,
  ListSubmissionDto,
  UpdateSubmissionDto,
} from './dto';
import { SubmissionService } from './submission.service';

@ApiTags('Submission')
@Controller('submissions')
@UseGuards(JwtGuard, PermissionGuard)
@ApiBearerAuth('JWT')
export class SubmissionController {
  private readonly logger = new Logger(SubmissionController.name);
  constructor(private readonly submissionService: SubmissionService) {}

  @Post()
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  create(@Body() dto: CreateSubmissionDto, @CurrentUser() cu: CUI) {
    dto.submittedBy = cu.uuid;
    dto.dob = new Date(dto.dob);
    dto.passportIssueDate = new Date(dto.passportIssueDate);
    dto.passportExpiryDate = new Date(dto.passportExpiryDate);
    return this.submissionService.create(dto, cu);
  }

  @Post('stripe-checkout')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  generateStripePaymentUrl(
    @Body() dto: GeneratePaymentUrlDto,
    @CurrentUser() cu: CUI,
  ) {
    return this.submissionService.createStripeCheckoutSession(dto, cu);
  }

  @Post('payment-url') // Nabil checkout
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  generatePaymentUrl(
    @Body() dto: GeneratePaymentUrlDto,
    @CurrentUser() cu: CUI,
  ) {
    return this.submissionService.generateNabilPaymentUrl(dto, cu);
  }

  @Post('wallet-checkout') // e-wallet checkout
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  payThroughWallet(@Body() dto: WalletPaymentDto, @CurrentUser() cu: CUI) {
    this.logger.log('wallet checkout');
    debugger;
    return this.submissionService.walletPayment(dto, cu);
  }

  @Get()
  @Permissions(ROUTE_PERMS.ADMIN_ONLY.RW)
  findAll(@Query() query: ListSubmissionDto) {
    query.submittedByName = query.submittedByName;
    return this.submissionService.findAll(query);
  }

  @Get('me')
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  myList(@Query() query: ListMySubmissionDto, @CurrentUser() cu: CUI) {
    query.userId = cu.uuid;
    return this.submissionService.findMySubmissions(query, cu);
  }

  @Get(':uuid')
  @Permissions(ROUTE_PERMS.SUBMISSION.READ)
  @ApiParam({ name: 'uuid', type: 'string' })
  findOne(@Param('uuid') uuid: string) {
    console.log('test');
    return this.submissionService.findOne(uuid);
  }

  @Patch(':uuid')
  @Permissions(ROUTE_PERMS.SUBMISSION.UPDATE)
  update(@Param('uuid') uuid: string, @Body() dto: UpdateSubmissionDto) {
    return this.submissionService.update(uuid, dto);
  }
}
