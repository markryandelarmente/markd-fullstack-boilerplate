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
