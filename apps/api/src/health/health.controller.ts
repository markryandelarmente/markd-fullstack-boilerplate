import { Controller, Get, Res } from '@nestjs/common';
import type { HealthPayload } from '@repo/types';
import { boilerplateTitle } from '@repo/ui/server';
import { formatGreeting } from '@repo/utils';
import { AllowAnonymous } from '../auth/allow-anonymous.decorator';
import type { Response } from 'express';

@AllowAnonymous()
@Controller('health')
export class HealthController {
  @Get()
  getHealth(@Res({ passthrough: true }) res: Response): HealthPayload {
    res.setHeader(
      'X-Boilerplate',
      `${boilerplateTitle}; ${formatGreeting('API')}`,
    );
    return { status: 'ok' };
  }
}
