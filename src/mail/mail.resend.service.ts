import { Injectable } from '@nestjs/common';
import { Resend } from 'resend';
import * as handlebars from 'handlebars';
import * as fs from 'fs';
import * as path from 'path';
import { EMAIL_SENDER, EMAIL_TEMPLATE } from 'src/constants';
import {
  ContactUsDto,
  PaymentEmailDto,
  VisaGrantedDto,
} from 'src/common/common.dto';

const ADMIN_BINOD = 'thebinod7@gmail.com';
const ADMIN_SANGAM = 'saasangam@gmail.com';

const NODE_ENV = process.env.NODE_ENV;

@Injectable()
export class ResendEmailService {
  private readonly resend: Resend;
  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY);
  }
  private loadTemplate(templateName: string, data: any): string {
    const filePath = path.join(
      __dirname,
      '../../mail',
      'templates',
      `${templateName}.hbs`,
    );
    const source = fs.readFileSync(filePath, 'utf8');
    const template = handlebars.compile(source);
    return template(data);
  }

  async sendVisaGrantedEmail(payload: VisaGrantedDto) {
    const html = this.loadTemplate(EMAIL_TEMPLATE.VISA_GRANTED, payload);
    return this.sendUsingResend({
      from: EMAIL_SENDER,
      to: payload.email,
      subject: 'Congratulations! Your Visa is Granted',
      html,
    });
  }

  async sendVisaAppliedEmail(payload: any) {
    const html = this.loadTemplate(EMAIL_TEMPLATE.VISA_APPLIED, payload);
    return this.sendUsingResend({
      from: EMAIL_SENDER,
      to: payload.email,
      subject: 'Visa Application Submitted Successfully',
      html,
    });
  }

  async sendOtpEmail(payload: any) {
    const html = this.loadTemplate(EMAIL_TEMPLATE.LOGIN, payload);
    return this.sendUsingResend({
      from: EMAIL_SENDER,
      to: payload.email,
      subject: 'Your OTP Code',
      html,
    });
  }

  async sendPaymentTxnMail(dto: PaymentEmailDto) {
    const html = this.loadTemplate(EMAIL_TEMPLATE.PAYMENT, dto);
    return this.sendUsingResend({
      from: EMAIL_SENDER,
      to: dto.email,
      subject: 'Thank you for your payment',
      html,
    });
  }

  async notifyAdmin(dto: PaymentEmailDto) {
    const html = this.loadTemplate(EMAIL_TEMPLATE.NOTIFY, dto);
    return this.sendUsingResend({
      from: EMAIL_SENDER,
      to: ADMIN_BINOD,
      cc: ADMIN_SANGAM,
      subject: 'New Payment Received',
      html,
    });
  }

  async sendContactUsMail(dto: ContactUsDto) {
    const html = this.loadTemplate(EMAIL_TEMPLATE.CONTACT, dto);
    return this.sendUsingResend({
      from: EMAIL_SENDER,
      to: ADMIN_BINOD,
      cc: ADMIN_SANGAM,
      subject: 'Contact from website',
      html,
    });
  }

  async sendUsingResend(dto: any) {
    if (NODE_ENV !== 'production') {
      console.log('Email not sent in non-production environment:');
      return { success: true };
    }
    const { error } = await this.resend.emails.send(dto);
    if (error) throw new Error('Failed to send email');
    return { success: true };
  }
}
