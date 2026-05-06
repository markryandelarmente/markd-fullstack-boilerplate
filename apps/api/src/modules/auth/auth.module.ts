import { Module } from '@nestjs/common';
import { AuthModule as BetterAuthNestModule } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';

import { ApiConfigModule } from '../../config/api-config.module';
import { ApiConfigService } from '../../config/api-config.service';
import { PrismaModule } from '../../prisma/prisma.module';
import { PrismaService } from '../../prisma/prisma.service';

@Module({
  imports: [
    BetterAuthNestModule.forRootAsync({
      imports: [ApiConfigModule, PrismaModule],
      inject: [ApiConfigService, PrismaService],
      useFactory: (apiConfig: ApiConfigService, prisma: PrismaService) => ({
        auth: betterAuth({
          database: prismaAdapter(prisma, {
            provider: 'postgresql',
          }),
          secret: apiConfig.auth.secret,
          baseURL: apiConfig.auth.baseUrl,
          trustedOrigins: apiConfig.auth.trustedOrigins,
          emailAndPassword: {
            enabled: true,
          },
          user: {
            additionalFields: {
              role: {
                type: 'string',
                required: false,
                defaultValue: 'user',
                input: false,
              },
            },
          },
        }),
      }),
    }),
  ],
  exports: [BetterAuthNestModule],
})
export class ApiAuthModule {}
