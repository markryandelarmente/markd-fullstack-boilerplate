import Redis from 'ioredis';

export async function verifyRedisConnects(redisUrl: string): Promise<void> {
  const client = new Redis(redisUrl, {
    lazyConnect: true,
    maxRetriesPerRequest: 1,
    connectTimeout: 5_000,
  });

  try {
    await client.connect();
    await client.ping();
  } finally {
    client.disconnect();
  }
}
