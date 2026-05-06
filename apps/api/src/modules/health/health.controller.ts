import { Controller, Get, Res } from '@nestjs/common';
import type { HealthPayload } from '@repo/types';
import type { Response } from 'express';

import { AllowAnonymous } from '../auth/allow-anonymous.decorator';
import { HealthService } from './health.service';

@AllowAnonymous()
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  getHealth(@Res({ passthrough: true }) res: Response): HealthPayload {
    res.setHeader('X-Boilerplate', this.healthService.getBoilerplateHeader());
    return this.healthService.getHealthPayload();
  }
}
