import { Injectable } from '@nestjs/common';
import { render } from '@react-email/render';
import type { ReactElement } from 'react';

@Injectable()
export class MailTemplateRenderer {
  async renderHtml(element: ReactElement): Promise<string> {
    return render(element);
  }

  async renderText(element: ReactElement): Promise<string> {
    return render(element, { plainText: true });
  }
}
