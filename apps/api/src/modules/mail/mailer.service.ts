import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';
import type { ReactElement } from 'react';

import { ApiConfigService } from '../../config/api-config.service';
import { MailTemplateRenderer } from './mail-template-renderer.service';

export interface SendMailParams {
  to: string | string[];
  subject: string;
  template: ReactElement;
}

@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);

  constructor(
    private readonly apiConfig: ApiConfigService,
    private readonly resend: Resend,
    private readonly templateRenderer: MailTemplateRenderer,
  ) {}

  async sendMail(params: SendMailParams): Promise<void> {
    const { to, subject, template } = params;
    const html = await this.templateRenderer.renderHtml(template);
    const text = await this.templateRenderer.renderText(template);
    const from = this.apiConfig.mail.from;

    const { data, error } = await this.resend.emails.send({
      from,
      to,
      subject,
      html,
      text,
    });

    if (error) {
      this.logger.warn(`Resend API error: ${error.message}`);
      throw new Error(error.message);
    }

    this.logger.debug(`Mail queued: id=${data?.id ?? 'unknown'}`);
  }
}
