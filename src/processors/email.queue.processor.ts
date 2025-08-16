import { Process, Processor } from '@nestjs/bull';
import { TXN_EMAIL_QUEUE } from 'src/constants';
import { JOBS } from 'src/constants/events';
import { ResendEmailService } from 'src/mail/mail.resend.service';

@Processor(TXN_EMAIL_QUEUE)
export class EmailQueueProcessor {
  constructor(readonly resendService: ResendEmailService) {}

  @Process(JOBS.EMAIL.VISA_GRANTED)
  async sendVisaGrantedEmail(job: any) {
    console.log('Sending Visa Granted Email...', job.data);
    return this.resendService.sendVisaGrantedEmail(job.data);
  }

  @Process(JOBS.EMAIL.VISA_APPLIED)
  async sendVisaAppliedEmail(job: any) {
    console.log('Sending Visa Applied Email...', job.data);
    return this.resendService.sendVisaAppliedEmail(job.data);
  }

  @Process(JOBS.EMAIL.SEND_OTP)
  async sendtOtpEMail(job: any) {
    console.log('Sending OTP Email...', job.data);
    return this.resendService.sendOtpEmail(job.data);
  }

  @Process(JOBS.EMAIL.SEND_PAYMENT_TXN_MAIL)
  async sendPaymentTxnEmial(job: any) {
    console.log('Sending Payment Txn Email...');
    return this.resendService.sendPaymentTxnMail(job.data);
  }

  @Process(JOBS.EMAIL.NOTIFY_ADMIN)
  async notifyAdmin(job: any) {
    console.log('Notifying admin...');
    return this.resendService.notifyAdmin(job.data);
  }

  @Process(JOBS.EMAIL.CONTACT_US)
  async contactUsEmail(job: any) {
    return this.resendService.sendContactUsMail(job.data);
  }
}
