# apps/api — Agent Rules

## API e2e bootstrap

- Always use `createE2eApp` from `apps/api/test/e2e-app.ts` when creating or editing API e2e tests.
- Do not duplicate per-spec Nest bootstrap logic (`Test.createTestingModule`, `createNestApplication`, `app.enableCors`, `ZodValidationPipe` setup, or app lifecycle wiring) inside individual e2e spec files.
- Keep behavior-specific helpers (for example auth cookie/session helpers) in the spec or helper module, but keep app bootstrap concerns in `createE2eApp`.
