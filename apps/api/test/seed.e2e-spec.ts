import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const apiDir = path.resolve(__dirname, '..');

function runDbSeed(env: NodeJS.ProcessEnv): void {
  execFileSync('pnpm', ['db:seed'], {
    cwd: apiDir,
    env: {
      ...process.env,
      ...env,
    },
    stdio: 'pipe',
  });
}

describe('Seed admin behavior (e2e)', () => {
  let prisma: PrismaClient;
  let databaseUrl: string;

  beforeAll(() => {
    databaseUrl =
      process.env.DATABASE_URL ??
      'postgresql://postgres:postgres@localhost:55432/starter?schema=public';

    prisma = new PrismaClient({
      adapter: new PrismaPg({ connectionString: databaseUrl }),
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it(
    'db:seed skips admin when env vars are unset and creates one admin when set',
    async () => {
      const email = `seed-admin-${Date.now()}@example.com`;
      const password = 'Password12345!';

      await prisma.user.deleteMany({ where: { email } });

      runDbSeed({
        DATABASE_URL: databaseUrl,
        SEED_ADMIN_EMAIL: '',
        SEED_ADMIN_PASSWORD: '',
      });

      const skipped = await prisma.user.findUnique({ where: { email } });
      expect(skipped).toBeNull();

      runDbSeed({
        DATABASE_URL: databaseUrl,
        SEED_ADMIN_EMAIL: email,
        SEED_ADMIN_PASSWORD: password,
      });

      const created = await prisma.user.findUnique({ where: { email } });
      expect(created).not.toBeNull();
      expect(created?.role).toBe('admin');
    },
    15000,
  );
});
