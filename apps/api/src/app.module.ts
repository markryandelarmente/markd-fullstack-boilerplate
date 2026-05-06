import { Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './auth';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { SampleModule } from './sample/sample.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule.forRoot({ auth }),
    HealthModule,
    SampleModule,
  ],
})
export class AppModule {}
