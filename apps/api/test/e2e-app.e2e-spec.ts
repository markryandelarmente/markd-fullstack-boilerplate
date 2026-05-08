import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createE2eApp } from './e2e-app';

describe('createE2eApp (e2e)', () => {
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

  it('returns initialized app handle and callable close function', async () => {
    expect(app).toBeDefined();
    expect(typeof closeApp).toBe('function');

    await request(app.getHttpServer()).get('/health').expect(200);
  });

  it('throws actionable error when required env remains unresolved', async () => {
    const originalDatabaseUrl = process.env.DATABASE_URL;
    delete process.env.DATABASE_URL;

    await expect(
      createE2eApp({
        envDefaults: {
          DATABASE_URL: '',
        },
      }),
    ).rejects.toThrow('Missing required env var: DATABASE_URL');

    process.env.DATABASE_URL = originalDatabaseUrl;
  });

  it('sets REDIS_URL default when not already in process.env', async () => {
    const original = process.env.REDIS_URL;
    delete process.env.REDIS_URL;

    const e2e = await createE2eApp();
    const redisUrl = process.env.REDIS_URL ?? '';
    expect(redisUrl.trim().length).toBeGreaterThan(0);
    await e2e.close();

    process.env.REDIS_URL = original;
  });

  it('throws when REDIS_URL remains empty for e2e bootstrap', async () => {
    const original = process.env.REDIS_URL;
    delete process.env.REDIS_URL;

    await expect(
      createE2eApp({
        envDefaults: {
          REDIS_URL: '',
        },
      }),
    ).rejects.toThrow('Missing required env var: REDIS_URL');

    process.env.REDIS_URL = original;
  });

  it('normalizes configured CORS origins and keeps credentials enabled', async () => {
    const e2e = await createE2eApp({
      corsOrigins: [' http://localhost:3000 ', ''],
    });

    const res = await request(e2e.app.getHttpServer())
      .options('/health')
      .set('Origin', 'http://localhost:3000')
      .set('Access-Control-Request-Method', 'GET')
      .expect(204);

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:3000');
    expect(res.headers['access-control-allow-credentials']).toBe('true');

    await e2e.close();
  });

  it('enforces validation behavior through HTTP endpoints', async () => {
    await request(app.getHttpServer()).post('/sample/validate').send({}).expect(400);
  });
});
