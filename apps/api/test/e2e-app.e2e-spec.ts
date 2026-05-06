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
});
