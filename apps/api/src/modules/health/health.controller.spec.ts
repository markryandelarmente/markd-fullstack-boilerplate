import { Test, TestingModule } from '@nestjs/testing';
import type { Response } from 'express';

import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [HealthService],
    }).compile();

    controller = module.get(HealthController);
  });

  it('returns JSON body { status: "ok" }', () => {
    const res = {
      setHeader: jest.fn(),
    } as unknown as Response;

    expect(controller.getHealth(res)).toEqual({ status: 'ok' });
    expect(res.setHeader).toHaveBeenCalled();
  });
});
