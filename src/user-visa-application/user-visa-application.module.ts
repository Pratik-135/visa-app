import { Module } from '@nestjs/common';
import { UserVisaApplicationController } from './user-visa-application.controller';
import { UserVisaApplicationService } from './user-visa-application.service';

@Module({
  controllers: [UserVisaApplicationController],
  providers: [UserVisaApplicationService],
})
export class UserVisaApplicationModule {}