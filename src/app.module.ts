import { BullModule } from '@nestjs/bull';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { PrismaModule } from './app-prisma/prisma.module';
import { PrismaService } from './app-prisma/prisma.service';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuditLogService } from './audit.logs.service';
import { AwsService } from './aws.service';
import { CountryModule } from './country/country.module';
import { ListenerModule } from './listener/listener.module';
import { MailModule } from './mail/mail.module';
import { EmailService } from './mail/mail.service';
import { ProcessorModule } from './processors/processor.module';
import { StatsService } from './stat.service';
import { SubmissionModule } from './submission/submission.module';
import { TransactionModule } from './transaction/transaction.module';
import { TransactionService } from './transaction/transaction.service';
import { AuthModule } from './user-management/auth.module';
import { UsersModule } from './users/users.module';
import { VisaPackageModule } from './visa-package/visa-package.module';
import { VisaModule } from './visa/visa.module';
import { TXN_EMAIL_QUEUE } from './constants';
import { ArticleModule } from './article/article.module';
import { AgentModule } from './agent/agent.module';
import { ProfileModule } from './Profile/profile.module';
import { CategoryModule } from './category/category.module';
import { AdsModule } from './ads/ads.module';
import { UserVisaApplicationModule } from './user-visa-application/user-visa-application.module';
import { EwalletModule } from './e-wallet/ewallet.module';
import { EwalletBalanceModule } from './eWalletBalance/ewalletBalance.module';
import { UnifiedTransactionLogModule } from './UnifiedTransactionLog/unified-transaction-log.module';


@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: configService.get('REDIS_PORT'),
          password: configService.get('REDIS_PASSWORD'),
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue({
      name: TXN_EMAIL_QUEUE,
    }),
    ProcessorModule,
    MailModule,
    ConfigModule.forRoot({ isGlobal: true }),
    AuthModule,
    VisaModule,
    PrismaModule,
    UsersModule,
    SubmissionModule,
    ListenerModule,
    EventEmitterModule.forRoot({ maxListeners: 10, ignoreErrors: false }),
    CountryModule,
    TransactionModule,
    VisaPackageModule,
    ArticleModule,
    AgentModule,
    ProfileModule,
    CategoryModule,
    AdsModule,
    UserVisaApplicationModule,
    EwalletModule,
    EwalletBalanceModule,
    UnifiedTransactionLogModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    StatsService,
    AwsService,
    AuditLogService,
    PrismaService,
    EmailService,
    TransactionService,
  ],
})
export class AppModule { }
