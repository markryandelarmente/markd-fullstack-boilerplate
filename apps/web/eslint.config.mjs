import { FlatCompat } from '@eslint/eslintrc';
import next from '@repo/eslint-config/next';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import tseslint from 'typescript-eslint';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

export default tseslint.config(
  ...next,
  ...compat.extends('next/core-web-vitals'),
  { ignores: ['.next/**', 'node_modules/**', 'out/**'] },
);
