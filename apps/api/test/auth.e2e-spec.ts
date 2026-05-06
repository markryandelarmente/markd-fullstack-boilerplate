import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';
import { AppModule } from '../src/app.module';

function joinSetCookieHeader(setCookie: string | string[] | undefined): string {
  if (setCookie == null) return '';
  return Array.isArray(setCookie) ? setCookie.join('; ') : setCookie;
}

/** Better Auth mounts at `/api/auth/*` (see `AuthModule` / `skipBodyParsingMiddleware`). */
describe('Better Auth (e2e)', () => {
  let app: INestApplication;

  beforeAll(() => {
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:55432/starter?schema=public';
    process.env.BETTER_AUTH_SECRET =
      process.env.BETTER_AUTH_SECRET ??
      '01234567890123456789012345678901-test-secret-dev-only';
    process.env.BETTER_AUTH_URL = process.env.BETTER_AUTH_URL ?? 'http://127.0.0.1';
    process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:3000';
  });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication({ bodyParser: false });
    app.useGlobalPipes(new ZodValidationPipe());

    const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    app.enableCors({
      origin: origins,
      credentials: true,
    });

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/auth/sign-up/email returns 200 and Set-Cookie', async () => {
    const email = `e2e-${Date.now()}@example.com`;
    const res = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .send({
        email,
        password: 'password12345',
        name: 'E2E User',
      })
      .expect(200);

    const cookies = res.headers['set-cookie'];
    expect(cookies).toBeDefined();
    const lines = Array.isArray(cookies) ? cookies : [cookies as string];
    expect(lines.some((line) => line.includes('better-auth'))).toBe(true);
  });

  it('GET /api/auth/get-session returns user when Cookie from sign-up is sent', async () => {
    const email = `e2e-session-${Date.now()}@example.com`;
    const signUp = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .send({
        email,
        password: 'password12345',
        name: 'Session User',
      })
      .expect(200);

    const cookieHeader = joinSetCookieHeader(signUp.headers['set-cookie']);
    expect(cookieHeader.length).toBeGreaterThan(0);

    const sess = await request(app.getHttpServer())
      .get('/api/auth/get-session')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(sess.body?.user?.email).toBe(email);
  });
});
