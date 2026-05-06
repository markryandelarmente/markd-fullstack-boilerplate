import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';
import { AppModule } from '../src/app.module';

function joinSetCookieHeader(setCookie: string | string[] | undefined): string {
  if (setCookie == null) return '';
  return Array.isArray(setCookie) ? setCookie.join('; ') : setCookie;
}

/** Signs up a new user and returns the raw Set-Cookie header joined as a string. */
async function signUpAndGetCookie(
  app: INestApplication,
  email: string,
  password = 'password12345',
): Promise<string> {
  const res = await request(app.getHttpServer())
    .post('/api/auth/sign-up/email')
    .send({ email, password, name: 'Test User' })
    .expect(200);

  const cookie = joinSetCookieHeader(res.headers['set-cookie']);
  expect(cookie.length).toBeGreaterThan(0);
  return cookie;
}

/**
 * Authorization routes e2e tests.
 *
 * Routes under test (implemented in Phase 2 GREEN):
 *   GET /sample/protected  — requires any authenticated session → 401 if missing
 *   GET /sample/admin      — requires role=admin → 403 for user, 200 for admin
 */
describe('Authorization routes (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaClient;

  beforeAll(() => {
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:55432/starter?schema=public';
    process.env.BETTER_AUTH_SECRET =
      process.env.BETTER_AUTH_SECRET ??
      '01234567890123456789012345678901-test-secret-dev-only';
    process.env.BETTER_AUTH_URL = process.env.BETTER_AUTH_URL ?? 'http://127.0.0.1';
    process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? 'http://localhost:3000';

    const connectionString = process.env.DATABASE_URL!;
    prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
  });

  afterAll(async () => {
    await prisma.$disconnect();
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
    app.enableCors({ origin: origins, credentials: true });

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  // ── Behavior 3 — Protected route rejects unauthenticated callers ──────────

  it('GET /sample/protected without cookie returns 401', async () => {
    await request(app.getHttpServer()).get('/sample/protected').expect(401);
  });

  // ── Behavior 4 — Protected route accepts authenticated user ───────────────

  it('GET /sample/protected with valid session cookie returns 200', async () => {
    const email = `authz-user-${Date.now()}@example.com`;
    const cookie = await signUpAndGetCookie(app, email);

    const res = await request(app.getHttpServer())
      .get('/sample/protected')
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body).toHaveProperty('message');
  });

  // ── Behavior 5 — Admin route: 403 for user, 200 for admin ────────────────

  it('GET /sample/admin with user-role session returns 403', async () => {
    const email = `authz-user-role-${Date.now()}@example.com`;
    const cookie = await signUpAndGetCookie(app, email);

    await request(app.getHttpServer())
      .get('/sample/admin')
      .set('Cookie', cookie)
      .expect(403);
  });

  it('GET /sample/admin with admin-role session returns 200', async () => {
    const email = `authz-admin-${Date.now()}@example.com`;
    const cookie = await signUpAndGetCookie(app, email);

    // Promote the user to admin directly via Prisma (seed is Phase 4)
    await prisma.user.update({
      where: { email },
      data: { role: 'admin' },
    });

    const res = await request(app.getHttpServer())
      .get('/sample/admin')
      .set('Cookie', cookie)
      .expect(200);

    expect(res.body).toHaveProperty('message');
  });
});
