/** @type {import('jest').Config} */
const e2e = require('./jest-e2e.json');
const { forceExit: _omitForceExit, ...e2eForWatch } = e2e;
void _omitForceExit;

/**
 * Watch mode runs **unit** + **e2e** together.
 * `forceExit` is omitted here so Jest stays in watch; `pnpm test` still uses `jest-e2e.json` with `forceExit`.
 */
module.exports = {
  projects: ['<rootDir>/jest.config.cjs', e2eForWatch],
};
