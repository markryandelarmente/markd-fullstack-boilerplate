import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import Redis from 'ioredis';
import { ThrottlerStorageRedisService } from 'nestjs-throttler-storage-redis';

import { FailOpenThrottlerStorage } from './common/throttler/fail-open-throttler.storage';
import { ApiConfigModule } from './config/api-config.module';
import { ApiConfigService } from './config/api-config.service';
import { ApiAuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { MailerModule } from './modules/mail/mailer.module';
import { SampleModule } from './modules/sample/sample.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ApiConfigModule,
    ThrottlerModule.forRootAsync({
      imports: [ApiConfigModule],
      inject: [ApiConfigService],
      useFactory: (api: ApiConfigService) => ({
        throttlers: [
          {
            name: 'default',
            ttl: api.rateLimit.ttlMs,
            limit: api.rateLimit.max,
          },
        ],
        storage: new FailOpenThrottlerStorage(
          new ThrottlerStorageRedisService(
            new Redis(api.redisUrl, {
              maxRetriesPerRequest: 3,
              connectTimeout: 5_000,
            }),
          ),
        ),
        skipIf: (context) => {
          const req = context.switchToHttp().getRequest<{ url?: string }>();
          return (req.url ?? '').startsWith('/api/auth');
        },
      }),
    }),
    PrismaModule,
    ApiAuthModule,
    HealthModule,
    MailerModule,
    SampleModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
