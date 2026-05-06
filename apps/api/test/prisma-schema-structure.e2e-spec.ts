import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

describe('Prisma domain schema structure (e2e)', () => {
  const apiRoot = path.resolve(__dirname, '..');
  const prismaRoot = path.join(apiRoot, 'prisma');
  const prismaConfigPath = path.join(apiRoot, 'prisma.config.ts');
  const packageJsonPath = path.join(apiRoot, 'package.json');

  it('uses a Prisma schema folder path in prisma.config.ts', () => {
    const prismaConfig = readFileSync(prismaConfigPath, 'utf8');
    expect(prismaConfig).toContain("schema: 'prisma/schema'");
    expect(prismaConfig).not.toContain("schema: 'prisma/schema.prisma'");
  });

  it('stores schemas in domain files under prisma/schema/', () => {
    expect(existsSync(path.join(prismaRoot, 'schema', 'core.prisma'))).toBe(true);
    expect(existsSync(path.join(prismaRoot, 'schema', 'users.prisma'))).toBe(true);
    expect(existsSync(path.join(prismaRoot, 'schema', 'auth.prisma'))).toBe(true);
  });

  it('does not keep legacy root schema.prisma after split', () => {
    expect(existsSync(path.join(prismaRoot, 'schema.prisma'))).toBe(false);
  });

  it('has drift-check scripts wired in apps/api package.json', () => {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8')) as {
      scripts?: Record<string, string>;
    };

    expect(packageJson.scripts?.['db:drift:check']).toBeDefined();
  });
});
