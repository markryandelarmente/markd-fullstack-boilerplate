import { Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';

import { FailOpenThrottlerStorage } from './fail-open-throttler.storage';

type ThrottlerStorageRecord = Awaited<ReturnType<ThrottlerStorage['increment']>>;

describe('FailOpenThrottlerStorage', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('allows the request when the inner storage rejects', async () => {
    jest.spyOn(Logger.prototype, 'warn').mockImplementation(() => undefined);
    const increment = jest.fn().mockRejectedValue(new Error('redis connection refused'));
    const inner: ThrottlerStorage = { increment };

    const storage = new FailOpenThrottlerStorage(inner);
    const result: ThrottlerStorageRecord = await storage.increment('k', 60, 10, 60, 'default');

    expect(result.isBlocked).toBe(false);
    expect(result.totalHits).toBe(0);
    expect(inner.increment).toHaveBeenCalledWith('k', 60, 10, 60, 'default');
  });
});
