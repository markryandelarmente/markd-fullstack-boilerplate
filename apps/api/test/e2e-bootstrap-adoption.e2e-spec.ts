import { readFileSync } from 'node:fs';
import path from 'node:path';

function readTestFile(name: string): string {
  return readFileSync(path.resolve(__dirname, name), 'utf8');
}

describe('e2e bootstrap adoption', () => {
  it('auth and authz specs use createE2eApp bootstrap seam', () => {
    const authSpec = readTestFile('auth.e2e-spec.ts');
    const authzSpec = readTestFile('authz.e2e-spec.ts');

    expect(authSpec).toContain("from './e2e-app'");
    expect(authzSpec).toContain("from './e2e-app'");
  });

  it('target specs no longer contain duplicated bootstrap setup blocks', () => {
    const appSpec = readTestFile('app.e2e-spec.ts');
    const authSpec = readTestFile('auth.e2e-spec.ts');
    const authzSpec = readTestFile('authz.e2e-spec.ts');

    for (const content of [appSpec, authSpec, authzSpec]) {
      expect(content).not.toContain('createNestApplication');
      expect(content).not.toContain('app.enableCors(');
      expect(content).not.toContain('new ZodValidationPipe()');
    }
  });
});
