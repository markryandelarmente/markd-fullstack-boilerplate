import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/**
 * Prisma ORM 7+: connection URLs for the CLI (migrate, db push, etc.) live here, not in schema.prisma.
 * Runtime uses `PrismaClient` + `@prisma/adapter-pg` (see `PrismaService`).
 */
const databaseUrl =
  process.env.DATABASE_URL ??
  'postgresql://postgres:postgres@127.0.0.1:55432/starter?schema=public';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'ts-node --compiler-options {"module":"CommonJS"} prisma/seed.ts',
  },
  datasource: {
    url: databaseUrl,
  },
});
