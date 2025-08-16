import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AuditLogService } from 'src/audit.logs.service';
import { EVENTS } from 'src/constants/events';
import { StatsService } from 'src/stat.service';

@Injectable()
export class ListenerService {
  constructor(
    private readonly statService: StatsService,
    @Inject(forwardRef(() => AuditLogService))
    private auditLogService: AuditLogService,
  ) {}

  @OnEvent(EVENTS.USER_CREATED)
  @OnEvent(EVENTS.USER_UPDATED)
  @OnEvent(EVENTS.VISA_CREATED)
  @OnEvent(EVENTS.SUBMISSION_CREATED)
  @OnEvent(EVENTS.SUBMISSION_UPDATED)
  async onDataChanged() {
    console.log('listener called!');
    return this.statService.saveAllStats();
  }

  @OnEvent(EVENTS.PAYMENT.NABIL_ORDER_REQUEST_CREATED)
  @OnEvent(EVENTS.PAYMENT.NABIL_ORDER_RESPONSE_FETCHED)
  @OnEvent(EVENTS.PAYMENT.NABIL_PAYMENT_RESPONSE_FETCHED)
  @OnEvent(EVENTS.PAYMENT.NABIL_STATUS_REQUEST_CREATED)
  @OnEvent(EVENTS.PAYMENT.NABIL_STATUS_RESPONSE_CREATED)
  @OnEvent(EVENTS.PAYMENT.STRIPE_PAYMENT_PAID)
  @OnEvent(EVENTS.PAYMENT.STRIPE_PAYMENT_FAILED)
  @OnEvent(EVENTS.PAYMENT.STRIPE_SESSION_CREATED)
  async createAuditLog(dto: any) {
    return this.auditLogService.create(dto);
  }
}
