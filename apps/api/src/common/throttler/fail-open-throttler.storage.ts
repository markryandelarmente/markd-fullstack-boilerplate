import { Logger } from '@nestjs/common';
import type { ThrottlerStorage } from '@nestjs/throttler';

type ThrottlerStorageRecord = Awaited<ReturnType<ThrottlerStorage['increment']>>;

function allowRequestRecord(): ThrottlerStorageRecord {
  return {
    totalHits: 0,
    timeToExpire: 0,
    isBlocked: false,
    timeToBlockExpire: 0,
  };
}

let nextId = 0;

export class FailOpenThrottlerStorage implements ThrottlerStorage {
  private readonly logger = new Logger(FailOpenThrottlerStorage.name);
  private readonly instanceId = ++nextId;

  constructor(private readonly inner: ThrottlerStorage) {}

  async increment(
    key: string,
    ttl: number,
    limit: number,
    blockDuration: number,
    throttlerName: string,
  ): Promise<ThrottlerStorageRecord> {
    try {
      const result = await this.inner.increment(key, ttl, limit, blockDuration, throttlerName);
      // eslint-disable-next-line no-console
      console.log(`[THROTTLE-DEBUG] inst=${this.instanceId} key=${key.slice(0, 16)} hits=${result.totalHits} blocked=${result.isBlocked} limit=${limit}`);
      return result;
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(`[THROTTLE-DEBUG] FAIL-OPEN error:`, err);
      this.logger.warn(
        `Redis throttler storage failed (${throttlerName}); allowing request (fail-open).`,
        err instanceof Error ? err.stack : err,
      );
      return allowRequestRecord();
    }
  }
}
