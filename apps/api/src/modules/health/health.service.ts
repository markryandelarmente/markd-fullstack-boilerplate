import { Injectable } from '@nestjs/common';
import type { HealthPayload } from '@repo/types';
import { boilerplateTitle } from '@repo/ui/server';
import { formatGreeting } from '@repo/utils';

@Injectable()
export class HealthService {
  getHealthPayload(): HealthPayload {
    return { status: 'ok' };
  }

  getBoilerplateHeader(): string {
    return `${boilerplateTitle}; ${formatGreeting('API')}`;
  }
}
