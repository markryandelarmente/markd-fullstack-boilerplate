<!-- rollback: git reset --hard 7da931f -->

# Implementation Todos — API E2E Bootstrap Module

**Spec:** 003-feat-api-e2e-bootstrap-module  
**Generated:** 2026-05-06  
**Status:** in-progress  
**Complexity:** complex  
**Phases:** 3

---

## Phase 1 — Create shared bootstrap seam (tracer bullet)
> Deliverable: `createE2eApp(options?)` exists and one e2e spec uses it end-to-end. Commit after this phase.

### Behavior 1 — Shared bootstrap can initialize API app for e2e callers
> Covers: AC1 — A shared e2e bootstrap module exists under `apps/api/test/` exposing `createE2eApp(options?)`.
> Covers: AC2 — The interface returns `{ app, close }` and supports typed options for `corsOrigins`, `envDefaults`, and optional `bodyParser`.

- [x] [RED] Write failing test: creating an app through `createE2eApp()` returns an initialized app handle and callable `close` lifecycle function.
- [x] [GREEN] Implement: add `apps/api/test/e2e-app.ts` exporting typed `createE2eApp(options?)` that builds `AppModule` test app and returns `{ app, close }`.

### Behavior 2 — Existing e2e caller can run through shared seam
> Covers: AC5 — `app.e2e-spec.ts`, `auth.e2e-spec.ts`, and `authz.e2e-spec.ts` are migrated to use the shared module.

- [x] [RED] Write failing test: `apps/api/test/app.e2e-spec.ts` uses only `createE2eApp()` for bootstrap and still passes endpoint assertions.
- [x] [GREEN] Implement: migrate `apps/api/test/app.e2e-spec.ts` to use the shared bootstrap module and remove local app setup.

---

## Phase 2 — Enforce bootstrap invariants and contract tests
> Deliverable: shared seam owns env validation/defaults, CORS setup, and validation-pipe behavior with explicit contract tests.

### Behavior 3 — Bootstrap validates required env and fails clearly when unresolved
> Covers: AC3 — The module applies env defaults, validates required env keys before app init, and throws clear errors when unresolved.

- [x] [RED] Write failing test: bootstrap throws actionable error when required keys remain unresolved after applying defaults.
- [x] [GREEN] Implement: add required-env resolution and explicit validation error handling in `apps/api/test/e2e-app.ts`.

### Behavior 4 — Bootstrap configures CORS and global validation consistently
> Covers: AC4 — The module initializes `AppModule`, enables CORS with credentials and configured origins, and applies global `ZodValidationPipe`.
> Covers: AC7 — Focused contract tests verify bootstrap outcomes (init success, CORS behavior, validation active, unresolved-env failure mode).

- [x] [RED] Write failing contract tests: assert init success, normalized configured origins with credentials enabled, and request validation behavior through HTTP endpoints.
- [x] [GREEN] Implement: finalize CORS normalization and global `ZodValidationPipe` application in shared bootstrap until contract tests pass.

---

## Phase 3 — Complete adoption and remove duplicate setup
> Deliverable: remaining target e2e specs use shared seam and duplicate bootstrap code is deleted.

### Behavior 5 — Auth e2e specs use shared bootstrap seam
> Covers: AC5 — `app.e2e-spec.ts`, `auth.e2e-spec.ts`, and `authz.e2e-spec.ts` are migrated to use the shared module.

- [ ] [RED] Write failing test: `auth.e2e-spec.ts` and `authz.e2e-spec.ts` compile and run with shared bootstrap calls and unchanged behavior assertions.
- [ ] [GREEN] Implement: migrate `apps/api/test/auth.e2e-spec.ts` and `apps/api/test/authz.e2e-spec.ts` to `createE2eApp(options?)`.

### Behavior 6 — Duplicate setup blocks are deleted from all target specs
> Covers: AC6 — Duplicated `beforeAll` env setup, `beforeEach` app/CORS/pipe setup, and `afterEach` close blocks are removed from those three specs.

- [ ] [RED] Write failing check: no target spec contains duplicated bootstrap setup blocks once migration is complete.
- [ ] [GREEN] Implement: remove remaining duplicated `beforeAll`/`beforeEach`/`afterEach` bootstrap logic from the three target specs.

---

## ⚠️ Risk Areas
- `apps/api/test/authz.e2e-spec.ts`: contains additional Prisma lifecycle (`beforeAll` / `afterAll`) that must remain while only bootstrap duplication is removed.
- `apps/api/test/e2e-app.ts` (new): env mutation can leak between tests if defaults are applied unsafely.
- CORS/env coupling: changing origin parsing may impact auth cookie test behavior if origin defaults diverge from current assumptions.

---

## 📋 Standards Applied
> Standards from project rules (.cursor/rules, .claude/rules, AGENTS.md, CLAUDE.md, apps/*/AGENTS.md) relevant to this feature. Sub-app AGENTS.md rules take precedence over root rules where they conflict.

- [ ] No directly applicable project rule file exists for `apps/api` test infrastructure; only `apps/web/AGENTS.md` form-construction standards were found.
- [ ] Keep behavior assertions through public HTTP interfaces (`supertest` endpoint behavior), not internal implementation details.

---

## Acceptance Criteria Coverage

| Criterion | Covered by |
|-----------|------------|
| AC1 — Shared e2e bootstrap module exists exposing `createE2eApp(options?)` | Phase 1 > Behavior 1 |
| AC2 — Interface returns `{ app, close }` with typed options | Phase 1 > Behavior 1 |
| AC3 — Env defaults + required-env validation + clear unresolved error | Phase 2 > Behavior 3 |
| AC4 — Initializes AppModule, CORS credentials/origins, global Zod validation pipe | Phase 2 > Behavior 4 |
| AC5 — `app`, `auth`, `authz` specs migrated to shared module | Phase 1 > Behavior 2; Phase 3 > Behavior 5 |
| AC6 — Duplicated bootstrap setup removed from three specs | Phase 3 > Behavior 6 |
| AC7 — Focused contract tests for init, CORS, validation, unresolved-env failure | Phase 2 > Behavior 4 |

---

## Completion Checklist

- [ ] All todos above checked off
- [ ] All acceptance criteria covered (see table above)
- [ ] `lint` passes with zero errors
- [ ] `build` passes
- [ ] `test` passes
- [ ] Manual test steps from spec verified
- [ ] Code review done (`/code-review`)
