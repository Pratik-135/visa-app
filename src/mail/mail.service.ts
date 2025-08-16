import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';
import { ConfigService } from '@nestjs/config';
import { MailerService } from '@nestjs-modules/mailer';
import { ContactUsDto, PaymentEmailDto } from 'src/common/common.dto';

const ADMIN_BINOD = 'thebinod7@gmail.com';
const ADMIN_SANGAM = 'saasangam@gmail.com';

const APP_URL = process.env.APP_WEB_URL;

@Injectable()
export class EmailService {
  private transporter: nodemailer.Transporter;
  constructor(
    private config: ConfigService,
    private mailerService: MailerService,
  ) {}

  async sendContactUsMail(dto: ContactUsDto) {
    await this.mailerService.sendMail({
      to: ADMIN_BINOD,
      cc: ADMIN_SANGAM,
      from: `No Reply <${this.config.get('SMTP_USERNAME')}>`,
      subject: 'Contact from website',
      template: './contact',
      context: {
        name: dto.name,
        email: dto.email,
        subject: dto.subject,
        message: dto.message,
      },
    });
  }

  async notifyAdmin(dto: PaymentEmailDto) {
    await this.mailerService.sendMail({
      to: ADMIN_BINOD,
      cc: ADMIN_SANGAM,
      from: `No Reply <${this.config.get('SMTP_USERNAME')}>`,
      subject: 'New Payment Received',
      template: './notify',
      context: {
        customerName: dto.name,
        email: dto.email,
        url: `${APP_URL}`,
      },
    });
  }

  async sendPaymentTxnMail(dto: PaymentEmailDto) {
    await this.mailerService.sendMail({
      to: dto.email,
      from: `No Reply <${this.config.get('SMTP_USERNAME')}>`,
      subject: 'Thank you for your payment',
      template: './payment',
      context: {
        customerName: dto.name,
      },
    });
  }

  async sendLoginOtp(email: string, name: string, otp: string) {
    await this.mailerService.sendMail({
      to: email,
      from: `No Reply <${this.config.get('SMTP_USERNAME')}>`,
      subject: 'Login OTP from NepexTravels',
      template: './login',
      context: {
        name: name,
        otp: otp,
      },
    });
  }

  async sendUserConfirmation(user: any) {
    const url = `example.com/auth/confirm?token=123456`;

    await this.mailerService.sendMail({
      to: user.email,
      from: `No Reply <${this.config.get('SMTP_USERNAME')}>`,
      subject: 'Welcome to Nice App! Confirm your Email',
      template: './confirm',
      context: {
        name: user.name,
        url: url,
      },
    });
  }
}
