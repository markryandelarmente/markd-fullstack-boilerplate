import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { ZodValidationPipe } from 'nestjs-zod';
import { AppModule } from '../src/app.module';

type EnvDefaults = Partial<
  Record<'DATABASE_URL' | 'BETTER_AUTH_SECRET' | 'BETTER_AUTH_URL' | 'CORS_ORIGIN', string>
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
};

export async function createE2eApp(options: CreateE2eAppOptions = {}): Promise<E2eAppHandle> {
  const envDefaults = {
    ...DEFAULT_ENV,
    ...options.envDefaults,
  };

  for (const [key, value] of Object.entries(envDefaults)) {
    const envKey = key as keyof EnvDefaults;
    process.env[envKey] = process.env[envKey] ?? value;
  }

  const moduleFixture = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleFixture.createNestApplication({
    bodyParser: options.bodyParser ?? false,
  });

  app.useGlobalPipes(new ZodValidationPipe());

  const origins =
    options.corsOrigins ??
    (process.env.CORS_ORIGIN ?? DEFAULT_ENV.CORS_ORIGIN)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

  app.enableCors({
    origin: origins,
    credentials: true,
  });

  await app.init();

  return {
    app,
    close: async () => {
      await app.close();
    },
  };
}
