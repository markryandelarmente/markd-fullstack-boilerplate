import { Injectable } from '@nestjs/common';
import { ConfigService, type ConfigType } from '@nestjs/config';

import { appConfig } from './app.config';

type ApiRuntimeConfig = ConfigType<typeof appConfig>;

@Injectable()
export class ApiConfigService {
  constructor(private readonly configService: ConfigService) {}

  private get api(): ApiRuntimeConfig {
    return this.configService.getOrThrow<ApiRuntimeConfig>('api', { infer: true });
  }

  get port(): number {
    return this.api.port;
  }

  get corsOrigins(): string[] {
    return this.api.corsOrigins;
  }

  get databaseUrl(): string {
    return this.api.databaseUrl;
  }

  get redisUrl(): string {
    return this.api.redisUrl;
  }

  get trustProxy(): boolean {
    return this.api.trustProxy;
  }

  get rateLimit(): ApiRuntimeConfig['rateLimit'] {
    return this.api.rateLimit;
  }

  get auth(): ApiRuntimeConfig['auth'] {
    return this.api.auth;
  }

  get mail(): ApiRuntimeConfig['mail'] {
    return this.api.mail;
  }
}
