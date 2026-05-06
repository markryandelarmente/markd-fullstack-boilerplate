<!-- rollback: git reset --hard 356ec6b -->

# Implementation Todos — Prisma Domain Schema Structure

**Spec:** 004-feat-prisma-domain-schema-structure  
**Generated:** 2026-05-06  
**Status:** in-progress  
**Complexity:** moderate  
**Phases:** 1

---

## ⚠️ Risk Areas
- `apps/api/prisma.config.ts`: incorrect schema path or feature flag config can break all Prisma CLI commands.
- `apps/api/prisma/schema/` domain file split: relation or mapping drift can silently alter generated SQL.
- `apps/api/prisma/seed.ts`: seed depends on `User` and `Account`; model resolution regressions can break admin seed behavior.
- Auth e2e routes (`apps/api/test/auth.e2e-spec.ts`, `apps/api/test/authz.e2e-spec.ts`): subtle schema drift can show up as session/account runtime failures.

---

## 📋 Standards Applied
> Standards from project rules (.cursor/rules, .claude/rules, AGENTS.md, CLAUDE.md, apps/*/AGENTS.md) relevant to this feature. Sub-app AGENTS.md rules take precedence over root rules where they conflict.

- [ ] API e2e tests use `createE2eApp` from `apps/api/test/e2e-app.ts` (no per-spec bootstrap duplication).
- [ ] Keep behavior-specific assertions in specs, but keep bootstrap concerns centralized in `createE2eApp`.

---

## Prisma CLI reads domain schema folder successfully
> Covers: AC1 — Prisma schema is reorganized into domain-specific files under a flat `apps/api/prisma/schema/` structure.; AC2 — Native Prisma multi-file schema (`prismaSchemaFolder`) is used; no custom schema-concatenation script is introduced.

- [x] [RED] Write failing verification: run `pnpm --filter @repo/api prisma validate` against a branch state where schema files are moved but CLI config is not yet updated, and capture the expected schema resolution failure.
- [ ] [GREEN] Implement: enable native multi-file schema in Prisma config and create `apps/api/prisma/schema/` with `core.prisma`, `users.prisma`, and `auth.prisma`.

## Domain ownership remains exact and semantically identical
> Covers: AC3 — Required files exist with this ownership: `core.prisma` (generator + datasource), `users.prisma` (User), `auth.prisma` (Session/Account/Verification).; AC4 — No model/table/field/index/constraint changes are introduced compared with the pre-refactor schema.

- [x] [RED] Write failing verification: run a schema-level diff check (`prisma migrate diff`) that compares current refactor output vs existing migration baseline and fails if any SQL changes are detected.
- [ ] [GREEN] Implement: move model blocks into the required domain files with unchanged attributes/relations/maps/indexes and re-run diff until it reports no change.

## Auth/session behavior is unchanged through public API routes
> Covers: AC5 — Auth/session behavior remains unchanged, including Better Auth-backed data interactions.; AC8 — Existing API test and Prisma workflows continue to pass with the new structure.

- [x] [RED] Write failing test expectation through public interfaces: run existing auth/session e2e suite (`pnpm --filter @repo/api test`) and confirm failures before final schema/config alignment.
- [ ] [GREEN] Implement: fix Prisma config/file placement issues so auth/session e2e tests pass without modifying auth behavior contracts.

## Migration safety guard enforces zero-drift refactor
> Covers: AC6 — No new migration file is created for this refactor.; AC7 — Verification demonstrates zero DB drift using Prisma diff/status checks.

- [x] [RED] Write failing verification: add a pre-check step that fails if any new directory appears under `apps/api/prisma/migrations` during this refactor.
- [ ] [GREEN] Implement: complete refactor without generating migrations, then run `prisma migrate diff`/status commands and record zero-drift result in implementation notes.

## Infrastructure / Config

- [ ] Update any Prisma script/config references that still assume `prisma/schema.prisma` as a single-file source.
- [ ] Run API Prisma workflows end-to-end: `prisma validate`, `prisma generate`, `db:seed` (with and without seed env vars).
- [ ] Run lint/build/test checks required by completion checklist.

---

## Acceptance Criteria Coverage

| Criterion | Covered by |
|-----------|------------|
| AC1 — Prisma schema is reorganized into domain-specific files under a flat `apps/api/prisma/schema/` structure. | Prisma CLI reads domain schema folder successfully |
| AC2 — Native Prisma multi-file schema (`prismaSchemaFolder`) is used; no custom schema-concatenation script is introduced. | Prisma CLI reads domain schema folder successfully |
| AC3 — Required files exist with this ownership: `core.prisma` (generator + datasource), `users.prisma` (User), `auth.prisma` (Session/Account/Verification). | Domain ownership remains exact and semantically identical |
| AC4 — No model/table/field/index/constraint changes are introduced compared with the pre-refactor schema. | Domain ownership remains exact and semantically identical |
| AC5 — Auth/session behavior remains unchanged, including Better Auth-backed data interactions. | Auth/session behavior is unchanged through public API routes |
| AC6 — No new migration file is created for this refactor. | Migration safety guard enforces zero-drift refactor |
| AC7 — Verification demonstrates zero DB drift using Prisma diff/status checks. | Migration safety guard enforces zero-drift refactor |
| AC8 — Existing API test and Prisma workflows continue to pass with the new structure. | Auth/session behavior is unchanged through public API routes; Infrastructure / Config |

---

## Completion Checklist

- [ ] All todos above checked off
- [ ] All acceptance criteria covered (see table above)
- [ ] `lint` passes with zero errors
- [ ] `build` passes
- [ ] `test` passes
- [ ] Manual test steps from spec verified
- [ ] Code review done (`/code-review`)
