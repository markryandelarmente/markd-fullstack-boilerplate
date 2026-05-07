import { Module } from '@nestjs/common';
import { Resend } from 'resend';

import { ApiConfigModule } from '../../config/api-config.module';
import { ApiConfigService } from '../../config/api-config.service';
import { MailTemplateRenderer } from './mail-template-renderer.service';
import { MailerService } from './mailer.service';

@Module({
  imports: [ApiConfigModule],
  providers: [
    MailTemplateRenderer,
    MailerService,
    {
      provide: Resend,
      useFactory: (apiConfig: ApiConfigService) => new Resend(apiConfig.mail.resendApiKey),
      inject: [ApiConfigService],
    },
  ],
  exports: [MailerService],
})
export class MailerModule {}
