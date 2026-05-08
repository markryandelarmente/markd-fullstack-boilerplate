import type { INestApplication } from '@nestjs/common';
import { ZodValidationPipe } from 'nestjs-zod';

import { ApiConfigService } from '../../config/api-config.service';
import { ApiExceptionFilter } from '../filters/api-exception.filter';

export function configureApp(app: INestApplication, apiConfig: ApiConfigService): void {
  app.useGlobalPipes(new ZodValidationPipe());
  app.useGlobalFilters(new ApiExceptionFilter());

  const httpServer = app.getHttpAdapter().getInstance();
  if (httpServer && typeof httpServer.set === 'function') {
    httpServer.set('trust proxy', apiConfig.trustProxy ? 1 : false);
  }

  app.enableCors({
    origin: apiConfig.corsOrigins,
    credentials: true,
  });
}
