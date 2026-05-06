import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { createE2eApp } from './e2e-app';

describe('API (e2e)', () => {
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

  it('GET /health returns 200 and { status: "ok" }', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST /sample/validate returns 400 for invalid body', async () => {
    const res = await request(app.getHttpServer()).post('/sample/validate').send({}).expect(400);

    expect(res.body.statusCode).toBe(400);
    expect(res.body.path).toBe('/sample/validate');
    expect(res.body).toHaveProperty('timestamp');
    expect(res.body).toHaveProperty('error');
  });

  it('POST /sample/validate returns 200 for valid body', async () => {
    const res = await request(app.getHttpServer())
      .post('/sample/validate')
      .send({ name: 'Ada' })
      .expect(200);
    expect(res.body).toEqual({ ok: true, name: 'Ada' });
  });
});
