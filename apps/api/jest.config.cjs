/** @type {import('jest').Config} */
module.exports = {
  displayName: 'unit',
  moduleFileExtensions: ['js', 'json', 'ts', 'tsx'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)sx?$': '@swc/jest',
  },
  collectCoverageFrom: ['**/*.ts', '**/*.tsx', '**/*.js'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  watchman: false,
  maxWorkers: 1,
};
