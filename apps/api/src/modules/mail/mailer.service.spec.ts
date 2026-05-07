import { Test, type TestingModule } from '@nestjs/testing';
import { createElement } from 'react';
import { Resend } from 'resend';

import { ApiConfigService } from '../../config/api-config.service';
import { ExampleHelloEmail } from './emails/example-hello.email';
import { MailTemplateRenderer } from './mail-template-renderer.service';
import { MailerService } from './mailer.service';

describe('MailerService', () => {
  const mockSend = jest.fn().mockResolvedValue({ data: { id: 'email-id' }, error: null });
  const mockRenderHtml = jest.fn().mockResolvedValue('<html><body>Hello, Ada.</body></html>');
  const mockRenderText = jest.fn().mockResolvedValue('Hello, Ada.\n');

  const mockApiConfig = {
    mail: {
      resendApiKey: 're_ci_placeholder_not_a_real_key',
      fromEmail: 'notifications@example.com',
      fromName: 'Starter Kit',
      from: 'Starter Kit <notifications@example.com>',
    },
  } as unknown as ApiConfigService;

  let moduleRef: TestingModule;
  let service: MailerService;

  beforeEach(async () => {
    mockSend.mockClear();
    mockRenderHtml.mockClear();
    mockRenderText.mockClear();
    moduleRef = await Test.createTestingModule({
      providers: [
        MailerService,
        { provide: ApiConfigService, useValue: mockApiConfig },
        {
          provide: Resend,
          useValue: { emails: { send: mockSend } },
        },
        {
          provide: MailTemplateRenderer,
          useValue: {
            renderHtml: mockRenderHtml,
            renderText: mockRenderText,
          },
        },
      ],
    }).compile();

    service = moduleRef.get(MailerService);
  });

  afterEach(async () => {
    if (moduleRef) {
      await moduleRef.close();
    }
  });

  it('renders HTML and text and calls Resend with from, to, subject, html, and text', async () => {
    await service.sendMail({
      to: 'recipient@example.com',
      subject: 'Example subject',
      template: createElement(ExampleHelloEmail, { name: 'Ada' }),
    });

    expect(mockSend).toHaveBeenCalledTimes(1);
    const payload = mockSend.mock.calls[0][0] as {
      from: string;
      to: string;
      subject: string;
      html: string;
      text: string;
    };

    expect(payload.from).toBe('Starter Kit <notifications@example.com>');
    expect(payload.to).toBe('recipient@example.com');
    expect(payload.subject).toBe('Example subject');
    expect(payload.html).toContain('Ada');
    expect(payload.text).toContain('Ada');
    expect(mockRenderHtml).toHaveBeenCalledTimes(1);
    expect(mockRenderText).toHaveBeenCalledTimes(1);
  });
});
