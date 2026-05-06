import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { resolve } from 'node:path';

import { appConfig } from './app.config';
import { ApiConfigService } from './api-config.service';
import { validateApiEnv } from './env.validation';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: resolve(process.cwd(), '.env'),
      load: [appConfig],
      validate: validateApiEnv,
    }),
  ],
  providers: [ApiConfigService],
  exports: [ConfigModule, ApiConfigService],
})
export class ApiConfigModule {}
