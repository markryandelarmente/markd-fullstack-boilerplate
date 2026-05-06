import { Module } from '@nestjs/common';
import { AuthModule } from '@thallesp/nestjs-better-auth';
import { auth } from './auth';
import { DemoModule } from './demo/demo.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';
import { SampleModule } from './sample/sample.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule.forRoot({ auth }),
    HealthModule,
    DemoModule,
    SampleModule,
  ],
})
export class AppModule {}
