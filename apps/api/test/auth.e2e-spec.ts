import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createE2eApp } from './e2e-app';

function joinSetCookieHeader(setCookie: string | string[] | undefined): string {
  if (setCookie == null) return '';
  return Array.isArray(setCookie) ? setCookie.join('; ') : setCookie;
}

/** Better Auth mounts at `/api/auth/*` (see `AuthModule` / `skipBodyParsingMiddleware`). */
describe('Better Auth (e2e)', () => {
  let app: INestApplication;
  let closeApp: () => Promise<void>;

  beforeEach(async () => {
    const e2e = await createE2eApp();
    app = e2e.app;
    closeApp = e2e.close;
  });

  afterEach(async () => {
    await closeApp();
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
