import globals from 'globals';
import tseslint from 'typescript-eslint';
import base from './base.mjs';

/**
 * NestJS / Node server apps: `import nest from '@repo/eslint-config/nest'`
 * then `export default [...nest]` (or compose with `tseslint.config(...nest, ...)`).
 */
export default tseslint.config(
  ...base,
  {
    languageOptions: {
      globals: {
        ...globals.node,
      },
    },
  },
);
