import type { INestApplication } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';

import { ApiConfigService } from '../../config/api-config.service';
import { ApiExceptionFilter } from '../filters/api-exception.filter';

export function configureApp(app: INestApplication, apiConfig: ApiConfigService): void {
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());

  app.enableCors({
    origin: apiConfig.corsOrigins,
    credentials: true,
  });
}
