import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';

/**
 * Base flat config for TypeScript projects. Apps extend via:
 * `import base from '@repo/eslint-config/base'` then spread into their root `eslint.config.mjs`.
 */
export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
);
