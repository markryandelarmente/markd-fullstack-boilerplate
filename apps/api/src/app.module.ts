import { Module } from '@nestjs/common';

import { ApiConfigModule } from './config/api-config.module';
import { ApiAuthModule } from './modules/auth/auth.module';
import { HealthModule } from './modules/health/health.module';
import { MailerModule } from './modules/mail/mailer.module';
import { SampleModule } from './modules/sample/sample.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ApiConfigModule,
    PrismaModule,
    ApiAuthModule,
    HealthModule,
    MailerModule,
    SampleModule,
  ],
})
export class AppModule {}
