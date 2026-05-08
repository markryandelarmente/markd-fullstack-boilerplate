import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { configureApp } from './common/bootstrap/configure-app';
import { verifyRedisConnects } from './common/bootstrap/verify-redis';
import { ApiConfigService } from './config/api-config.service';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, {
    bodyParser: false,
    bufferLogs: true,
  });
  const apiConfig = app.get(ApiConfigService);

  await verifyRedisConnects(apiConfig.redisUrl);
  configureApp(app, apiConfig);

  await app.listen(apiConfig.port);
}

void bootstrap();
