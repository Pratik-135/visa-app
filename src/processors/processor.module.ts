import { Global, Module } from '@nestjs/common';
import { EmailService } from 'src/mail/mail.service';
import { EmailQueueProcessor } from './email.queue.processor';
import { ResendEmailService } from 'src/mail/mail.resend.service';

@Global()
@Module({
  imports: [],
  providers: [EmailService, EmailQueueProcessor, ResendEmailService],
})
export class ProcessorModule {}
