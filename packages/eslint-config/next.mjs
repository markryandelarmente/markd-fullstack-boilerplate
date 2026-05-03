import globals from 'globals';
import tseslint from 'typescript-eslint';
import base from './base.mjs';

/**
 * Next.js apps: import this preset, then add `eslint-config-next` via FlatCompat
 * once `eslint-config-next` is installed in `apps/web` (see Next.js ESLint docs).
 * Example: `export default tseslint.config(...next, ...compat.extends('next/core-web-vitals'))`
 */
export default tseslint.config(
  ...base,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
      },
    },
  },
);
