import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { configureApp } from '../src/common/bootstrap/configure-app';
import { ApiConfigService } from '../src/config/api-config.service';

/** Logical DB 15 keeps Nest e2e throttle keys off dev/default DB 0. */
export const E2E_REDIS_URL = 'redis://127.0.0.1:56379/15';

type EnvDefaults = Partial<
  Record<
    | 'DATABASE_URL'
    | 'BETTER_AUTH_SECRET'
    | 'BETTER_AUTH_URL'
    | 'CORS_ORIGIN'
    | 'PORT'
    | 'RESEND_API_KEY'
    | 'MAIL_FROM_EMAIL'
    | 'MAIL_FROM_NAME'
    | 'REDIS_URL'
    | 'RATE_LIMIT_MAX'
    | 'RATE_LIMIT_TTL_MS'
    | 'TRUST_PROXY',
    string
  >
>;

export interface CreateE2eAppOptions {
  corsOrigins?: string[];
  envDefaults?: EnvDefaults;
  bodyParser?: boolean;
}

export interface E2eAppHandle {
  app: INestApplication;
  close: () => Promise<void>;
}

const DEFAULT_ENV: Record<keyof EnvDefaults, string> = {
  DATABASE_URL: 'postgresql://postgres:postgres@localhost:55432/starter?schema=public',
  BETTER_AUTH_SECRET: '01234567890123456789012345678901-test-secret-dev-only',
  BETTER_AUTH_URL: 'http://127.0.0.1',
  CORS_ORIGIN: 'http://localhost:3000',
  PORT: '4000',
  RESEND_API_KEY: 're_e2e_placeholder_not_a_real_key',
  MAIL_FROM_EMAIL: 'onboarding@resend.dev',
  MAIL_FROM_NAME: '',
  REDIS_URL: E2E_REDIS_URL,
  RATE_LIMIT_MAX: '10000',
  RATE_LIMIT_TTL_MS: '60000',
  TRUST_PROXY: '0',
};

const ENV_KEYS = Object.keys(DEFAULT_ENV) as Array<keyof EnvDefaults>;

const REQUIRED_ENV_KEYS: Array<keyof EnvDefaults> = [
  'DATABASE_URL',
  'BETTER_AUTH_SECRET',
  'BETTER_AUTH_URL',
  'RESEND_API_KEY',
  'MAIL_FROM_EMAIL',
  'REDIS_URL',
];

export async function createE2eApp(options: CreateE2eAppOptions = {}): Promise<E2eAppHandle> {
  const effectiveEnv = {
    ...DEFAULT_ENV,
    ...options.envDefaults,
  } as Record<keyof EnvDefaults, string>;

  if (options.corsOrigins) {
    effectiveEnv.CORS_ORIGIN = options.corsOrigins.join(',');
  }

  for (const [key, value] of Object.entries(effectiveEnv)) {
    const envKey = key as keyof EnvDefaults;
    process.env[envKey] = value;
  }

  for (const key of REQUIRED_ENV_KEYS) {
    if (!process.env[key]?.trim()) {
      throw new Error(`Missing required env var: ${key}`);
    }
  }

  const { AppModule } = await import('../src/app.module');

  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication({
    bodyParser: options.bodyParser ?? false,
  });

  const apiConfig = app.get(ApiConfigService);
  configureApp(app, apiConfig);

  await app.init();

  return {
    app,
    close: async () => {
      await app.close();
      for (const key of ENV_KEYS) {
        process.env[key] = DEFAULT_ENV[key];
      }
    },
  };
}
