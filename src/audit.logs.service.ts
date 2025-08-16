import { Injectable } from '@nestjs/common';
import { PrismaService } from './app-prisma/prisma.service';
import { CreateAuditLogsDto } from './common/common.dto';

@Injectable()
export class AuditLogService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateAuditLogsDto) {
    try {
      return this.prisma.auditLog.create({
        data: dto,
      });
    } catch (error) {
      console.log('AuditLogError=>', error);
    }
  }
}
