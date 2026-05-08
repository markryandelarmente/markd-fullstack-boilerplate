# apps/api — Agent Rules

## API structure

- Keep runtime feature code under `apps/api/src/modules/<feature>`.
- Keep cross-cutting bootstrap and HTTP concerns under `apps/api/src/common`.
- Keep env/config loading and typed config helpers under `apps/api/src/config`.
- Keep controllers thin and move business logic into injectable services.
- Do not read `process.env` directly from feature controllers/services; use the shared config layer instead.
- Prefer the app-owned Prisma service/module for database access and auth integration wiring.

## API e2e bootstrap

- API e2e tests require **Redis** (see `REDIS_URL` / `E2E_REDIS_URL` in `test/e2e-app.ts`; default logical DB **`/15`** on port **56379** with root `docker-compose.yml`). `createE2eApp` flushes that DB before each boot so throttler state stays isolated.
- Always use `createE2eApp` from `apps/api/test/e2e-app.ts` when creating or editing API e2e tests.
- Do not duplicate per-spec Nest bootstrap logic (`Test.createTestingModule`, `createNestApplication`, `configureApp`, or app lifecycle wiring) inside individual e2e spec files.
- Keep behavior-specific helpers (for example auth cookie/session helpers) in the spec or helper module, but keep app bootstrap concerns in `createE2eApp`.
