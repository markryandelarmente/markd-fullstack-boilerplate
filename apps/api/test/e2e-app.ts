import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';

import { configureApp } from '../src/common/bootstrap/configure-app';
import { ApiConfigService } from '../src/config/api-config.service';

type EnvDefaults = Partial<
  Record<
    | 'DATABASE_URL'
    | 'BETTER_AUTH_SECRET'
    | 'BETTER_AUTH_URL'
    | 'CORS_ORIGIN'
    | 'PORT'
    | 'RESEND_API_KEY'
    | 'MAIL_FROM_EMAIL'
    | 'MAIL_FROM_NAME',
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
};

const REQUIRED_ENV_KEYS: Array<keyof EnvDefaults> = [
  'DATABASE_URL',
  'BETTER_AUTH_SECRET',
  'BETTER_AUTH_URL',
  'RESEND_API_KEY',
  'MAIL_FROM_EMAIL',
];

export async function createE2eApp(options: CreateE2eAppOptions = {}): Promise<E2eAppHandle> {
  const envDefaults = {
    ...DEFAULT_ENV,
    ...options.envDefaults,
  };

  for (const [key, value] of Object.entries(envDefaults)) {
    const envKey = key as keyof EnvDefaults;
    process.env[envKey] = process.env[envKey] ?? value;
  }

  if (options.corsOrigins) {
    process.env.CORS_ORIGIN = options.corsOrigins.join(',');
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
    },
  };
}
