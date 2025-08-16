import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { Global, Module } from '@nestjs/common';
import { EmailService } from './mail.service';
import { join } from 'path';
import { ConfigService } from '@nestjs/config';

const EMAIL_TEMPLATE_DIR = join(__dirname, '../../mail/templates');

@Global()
@Module({
  imports: [
    MailerModule.forRootAsync({
      useFactory: async (config: ConfigService) => ({
        transport: {
          host: config.get('SMTP_HOST'),
          port: config.get('SMTP_PORT'),
          secure: false,
          auth: {
            user: config.get('SMTP_USERNAME'),
            pass: config.get('SMTP_PASSWORD'),
          },
          logger: true,
          tls: {
            rejectUnauthorized: false,
          },
          requireTLS: false,
        },
        defaults: {
          from: `No Reply <${config.get('SMTP_USERNAME')}>`,
        },
        template: {
          dir: EMAIL_TEMPLATE_DIR,
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
      inject: [ConfigService],
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class MailModule {}
