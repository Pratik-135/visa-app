import { Global, Module } from '@nestjs/common';
import { PrismaService } from 'src/app-prisma/prisma.service';
import { EmailService } from 'src/mail/mail.service';
import { StatsService } from 'src/stat.service';
import { ListenerService } from './listener.service';
import { AuditLogService } from 'src/audit.logs.service';

@Global()
@Module({
  imports: [],
  providers: [
    StatsService,
    PrismaService,
    ListenerService,
    EmailService,
    AuditLogService,
  ],
})
export class ListenerModule {}
