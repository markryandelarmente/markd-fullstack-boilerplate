# API E2E Bootstrap Module

**Type:** feature  
**Status:** done  
**Created:** 2026-05-06  
**Branch:** feature/api-e2e-bootstrap-module

---

## Overview
API e2e tests currently repeat the same Nest bootstrap setup across multiple spec files. This feature introduces a shared `createE2eApp(options?)` module that centralizes app initialization, shared HTTP bootstrap setup, and required environment defaults/validation. The goal is to increase test locality and reduce shallow boilerplate in endpoint behavior specs.

## Goals
- Provide a single deep interface for API e2e app bootstrap.
- Remove duplicated setup and teardown logic from existing e2e specs.
- Make bootstrap error modes explicit when required env configuration is unresolved.

## Acceptance Criteria
- [ ] A shared e2e bootstrap module exists under `apps/api/test/` exposing `createE2eApp(options?)`.
- [ ] The interface returns `{ app, close }` and supports typed options for `corsOrigins`, `envDefaults`, and optional `bodyParser`.
- [ ] The module applies env defaults, validates required env keys before app init, and throws clear errors when unresolved.
- [ ] The module initializes `AppModule`, applies the shared API bootstrap (`configureApp`) so CORS, global `ZodValidationPipe`, and exception filter behavior stay aligned with production.
- [ ] `app.e2e-spec.ts`, `auth.e2e-spec.ts`, and `authz.e2e-spec.ts` are migrated to use the shared module.
- [ ] Duplicated `beforeAll` env setup, `beforeEach` app/CORS/pipe setup, and `afterEach` close blocks are removed from those three specs.
- [ ] Focused contract tests verify bootstrap outcomes (init success, CORS behavior, validation active, unresolved-env failure mode).

## Scope

### In Scope
- Create a shared API test bootstrap module (`createE2eApp(options?)`) in `apps/api/test/`.
- Add typed options for runtime configuration injection (`corsOrigins`, `envDefaults`, `bodyParser`).
- Validate required env keys at the module boundary and fail fast with clear errors.
- Add module-level contract tests for observable bootstrap behavior.
- Migrate existing API e2e specs (`app`, `auth`, `authz`) to the new seam.

### Out of Scope
- Refactoring auth scenario helper functions (e.g. `joinSetCookieHeader`, `signUpAndGetCookie`).
- Changes to endpoint behavior assertions or auth domain behavior.
- Changes to `seed.e2e-spec.ts` beyond incidental formatting/import updates required by tooling.

## Technical Design

### Affected Areas
- `apps/api/test/app.e2e-spec.ts`
- `apps/api/test/auth.e2e-spec.ts`
- `apps/api/test/authz.e2e-spec.ts`
- New shared module file(s) in `apps/api/test/` (e.g. `e2e-app.ts`)
- New tests for the shared bootstrap module in `apps/api/test/`

### Data / Schema Changes
None.

### API Changes
None (no production HTTP contract changes).

### Dependencies
- NestJS testing utilities (`@nestjs/testing`, `INestApplication`)
- `AppModule` from `apps/api/src/app.module`
- Shared bootstrap helper from `apps/api/src/common/bootstrap/configure-app.ts`
- Existing environment variables: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`

## Edge Cases & Error Handling
- If required env variables are not present after applying defaults, bootstrap fails with explicit, actionable error messages.
- If `corsOrigins` is provided as empty or malformed input, module normalizes/filters values consistently and applies deterministic CORS config.
- If a caller overrides `bodyParser`, behavior remains explicit and isolated to that test app instance.
- `close` must always be safe to call after partial failures to avoid leaking app resources between tests.

## Open Questions
- None.

## Notes
This is a test-infrastructure refactor designed to deepen the bootstrap module seam and improve locality. Adoption strategy is a single-change migration of all three target e2e specs with no compatibility layer or feature flag.
