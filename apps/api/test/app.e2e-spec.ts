import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ZodValidationPipe } from 'nestjs-zod';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('API (e2e)', () => {
  let app: INestApplication;

  beforeAll(() => {
    process.env.DATABASE_URL =
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:55432/starter?schema=public';
  });

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ZodValidationPipe());
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('GET /health returns 200 and { status: "ok" }', async () => {
    const res = await request(app.getHttpServer()).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('POST /demo/validate returns 400 for invalid body', async () => {
    await request(app.getHttpServer()).post('/demo/validate').send({}).expect(400);
  });

  it('POST /demo/validate returns 200 for valid body', async () => {
    const res = await request(app.getHttpServer())
      .post('/demo/validate')
      .send({ name: 'Ada' })
      .expect(200);
    expect(res.body).toEqual({ ok: true, name: 'Ada' });
  });
});
