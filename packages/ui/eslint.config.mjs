import base from '../eslint-config/base.mjs';

export default [
  ...base,
  {
    ignores: ['**/node_modules/**', '**/dist/**'],
  },
];
