import {
  Body,
  Controller,
  Get,
  ParseFilePipe,
  Post,
  Delete,
  RawBodyRequest,
  Req,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
  BadRequestException,
  Query,
} from '@nestjs/common';
import {
  FileFieldsInterceptor,
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';
import { AwsService } from './aws.service';
import {
  FILE_UPLOAD_BODY,
  MAX_FILES,
  MULTER_FILE_VALIDATIONS,
} from './constants';
import { ROUTE_PERMS } from './constants/perms';
import { StatsService } from './stat.service';
import { JwtGuard } from './user-management/guard';
import { Permissions } from './user-management/guard/permission/permission.decorator';
import { PermissionGuard } from './user-management/guard/permission/permission.guard';
import { Response } from 'express';
import { ContactUsDto } from './common/common.dto';

export const UPLOAD_BODY = {
  schema: {
    type: 'object',
    properties: {
      file: {
        type: 'string',
        format: 'binary',
      },
    },
  },
};

@ApiTags('App')
@Controller('app')
@ApiBearerAuth('JWT')
export class AppController {
  constructor(
    private readonly appService: AppService,
    private aws: AwsService,
    private statsService: StatsService,
  ) {}

  @Post('stripe-webhook')
  async handleStripeWebhook(@Req() req: RawBodyRequest<Request>) {
    console.log('Stripe webhook received');
    await this.appService.handleWebhook(req);
  }

  @Post('nabil-payment') // Nabil webhook
  paymentData(@Body() dto: any, @Res() res: Response) {
    return this.appService.processNabilPaymentData(dto, res);
  }

  @Post('contact')
  contact(@Body() dto: ContactUsDto) {
    return this.appService.sendContactEmail(dto);
  }

  @UseGuards(JwtGuard, PermissionGuard)
  @Permissions(ROUTE_PERMS.PUBLIC_READ)
  @Get('stats')
  getHello() {
    return this.statsService.findAll();
  }

  @Post('email')
  testEmail() {
    return this.appService.tesEMail();
  }

  @UseGuards(JwtGuard)
  @Post('upload-single')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody(UPLOAD_BODY)
  uploadSingleFile(
    @UploadedFile(new ParseFilePipe(MULTER_FILE_VALIDATIONS))
    file: Express.Multer.File,
  ) {
    return this.aws.uploadSingleFile(file);
  }

  @UseGuards(JwtGuard)
  @Delete('delete-single')
  async deleteSingleFile(@Query('url') fileUrl: string) {
    if (!fileUrl) {
      throw new BadRequestException('File URL is required');
    }
    return await this.aws.deleteFileByUrl(fileUrl);
  }

  @UseGuards(JwtGuard)
  @Post('upload-passport')
  @UseInterceptors(FileInterceptor('file'))
  @ApiConsumes('multipart/form-data')
  @ApiBody(UPLOAD_BODY)
  uploadPassport(
    @UploadedFile(new ParseFilePipe(MULTER_FILE_VALIDATIONS))
    file: Express.Multer.File,
  ) {
    return this.aws.uploadPassportAndExtractInfo(file);
  }

  @UseGuards(JwtGuard)
  @Post('upload')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'photo', maxCount: 1 },
      { name: 'passportImage', maxCount: 1 },
    ]),
  )
  @ApiConsumes('multipart/form-data')
  @ApiBody(FILE_UPLOAD_BODY)
  uploadFile(
    @UploadedFiles()
    files: {
      photo: Express.Multer.File;
      passportImage: Express.Multer.File;
    },
  ) {
    return this.aws.uploadPhotoAndPassport(files.photo, files.passportImage);
  }

  @UseGuards(JwtGuard)
  @Post('upload-multiple')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', MAX_FILES))
  uploadMultiple(
    @UploadedFiles(new ParseFilePipe(MULTER_FILE_VALIDATIONS))
    files: Express.Multer.File[],
  ) {
    return this.aws.uploadMultipleFiles(files);
  }
}
