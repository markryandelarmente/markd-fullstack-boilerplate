import { Module } from '@nestjs/common';
import { DemoModule } from './demo/demo.module';
import { HealthModule } from './health/health.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule, HealthModule, DemoModule],
})
export class AppModule {}
