<!-- rollback: git reset --hard 7eeae0f -->
# Implementation Todos — Turborepo Monorepo Boilerplate

**Spec:** 001-feat-turborepo-monorepo-boilerplate  
**Generated:** 2026-05-03  
**Status:** in-progress  
**Complexity:** complex  
**Phases:** 5

---

## Phase 1 — Workspace & shared tooling

> Deliverable: PNPM workspaces + Turborepo run from root; shared `tsconfig` and `eslint-config` packages exist; `pnpm install` succeeds; root `lint` / `typecheck` scripts invoke turbo (may no-op until apps exist). Commit after this phase.

### Monorepo shell

> Covers: AC1 — `pnpm install` succeeds from the repo root with no errors

- [x] [GREEN] Add root `package.json` with `packageManager` (pnpm), `engines` (Node), scripts: `dev`, `build`, `lint`, `typecheck`, `test` delegating to Turborepo
- [x] [GREEN] Add `pnpm-workspace.yaml` including `apps/*` and `packages/*`
- [x] [GREEN] Add `turbo.json` with `tasks` for `dev`, `build`, `lint`, `typecheck`, `test` and correct `dependsOn` (e.g. `test` / `build` where needed per Turborepo v2 conventions)
- [x] [GREEN] Add `.nvmrc` (or `.node-version`) matching `engines.node`
- [x] [GREEN] Add `.gitignore` appropriate for Node, Next.js, Prisma, Turbo, and env files

### Shared config packages

> Covers: AC11 — `pnpm lint` and `pnpm typecheck` pass across all apps and packages (once consumers exist, this phase establishes the packages)

- [x] [GREEN] Create `packages/tsconfig` with base `tsconfig.json` (and optional `nest.json` / `next.json` extends) published via `exports` or documented `extends` paths
- [x] [GREEN] Create `packages/eslint-config` with shareable flat or legacy configs for base + Nest + Next consumers; document how apps extend them
- [x] [GREEN] Wire each new package with its own `package.json`, `typescript`, and eslint peer/deps as needed so `pnpm install` resolves

---

## Phase 2 — Shared library packages

> Deliverable: `packages/types`, `packages/utils`, and `packages/ui` build (or typecheck) cleanly and export something each app can import. Commit after this phase.

### `packages/types`

> Covers: AC5 — `packages/types` importable from both apps

- [ ] [GREEN] Create `packages/types` with `package.json` `exports`, `tsconfig` extending repo base, and at least one exported type (e.g. `HealthStatus`)
- [ ] [RED] Add a minimal typecheck or test that fails if the package does not build (optional: small `tsd`-style check or turbo `typecheck` task)
- [ ] [GREEN] Fix exports until `pnpm typecheck --filter=@repo/types` (or chosen package name) passes

### `packages/utils`

> Covers: AC5 — `packages/utils` importable

- [ ] [GREEN] Create `packages/utils` with one trivial pure function and tests optional (follow eslint-config); ensure build/tsc output configured for consumers

### `packages/ui` (Shadcn stub)

> Covers: AC5 — `packages/ui` importable from both apps; supports AC4 — component from `packages/ui` on web

- [ ] [GREEN] Initialize `packages/ui` for React components (Tailwind + Shadcn-compatible structure): `package.json`, `tsconfig`, barrel export
- [ ] [GREEN] Add one minimal shared component (e.g. `Button` or `HelloCard`) styled with Tailwind; document how `apps/web` consumes styles (transpilePackages / tailwind content paths)
- [ ] [GREEN] Add a **server-safe** secondary export from `packages/ui` (e.g. `export const boilerplateTitle = "…"` in a non-React entry or subpath) so `apps/api` can `import` from `@repo/ui` without pulling React/DOM — satisfies AC5 literally

---

## Phase 3 — Postgres, Prisma, and API tracer

> Deliverable: `docker compose up` provides Postgres; `apps/api` runs NestJS; `GET /health` returns `{ "status": "ok" }`; Prisma `User` model migrates; seed stub runs; one Jest unit test and one Supertest e2e pass; Zod validation is demonstrably wired; API imports shared `types`, `utils`, and server-safe `ui` export. Commit after this phase.

### Local database

> Covers: AC6 — Docker Compose starts Postgres Prisma can connect to; AC7 — placeholder `User` model and `migrate dev`; AC8 — seed stub and `pnpm db:seed`

- [ ] [GREEN] Add `docker-compose.yml` at repo root with Postgres service, named volume, port mapping, and healthcheck
- [ ] [GREEN] Scaffold `apps/api` NestJS app using `packages/tsconfig` / `packages/eslint-config`; add workspace dependencies on `packages/types`, `packages/utils`, `packages/ui`
- [ ] [GREEN] Add `apps/api/prisma/schema.prisma` with `User` model per spec; configure `DATABASE_URL` in `apps/api/.env.example`
- [ ] [GREEN] Add `apps/api/prisma/seed.ts` stub and `prisma` seed config in `package.json`; add `db:seed` script (on `apps/api` and/or root via turbo filter — match README)
- [ ] [GREEN] Run initial migration (`prisma migrate`) and commit migration folder

### Health endpoint (TDD)

> Covers: AC3 — `GET /health` returns `{ status: "ok" }`; AC10 — Jest + Supertest examples; AC5 — use shared types/utils (and optional `ui` string) in response

- [ ] [RED] Write failing unit test: `GET /health` (via `HealthController`) returns JSON body `{ status: "ok" }` with appropriate status code
- [ ] [GREEN] Implement `HealthModule` / `HealthController` and register in `AppModule`; compose response using exports from `packages/types` and `packages/utils` (and optional `packages/ui` server-safe export)
- [ ] [RED] Write failing e2e test: HTTP `GET /health` returns 200 and `{ status: "ok" }` (public HTTP interface)
- [ ] [GREEN] Wire NestJS bootstrap (`main.ts`) so e2e passes (global prefix only if tests account for it)

### Prisma in the app

> Covers: AC6, AC7 — Prisma usable at runtime

- [ ] [GREEN] Add `PrismaService` / `PrismaModule` and register globally or in `AppModule`; ensure `prisma generate` runs on postinstall or `build` in `apps/api`

### Zod validation (TDD)

> Covers: In-scope item — NestJS scaffold includes Zod validation pipe

- [ ] [RED] Write failing e2e (or unit + e2e) test: `POST` to a boilerplate route with **invalid** body returns **400** when validated by Zod (describe behavior, not pipe class name)
- [ ] [GREEN] Add minimal boilerplate route (e.g. `POST /demo/validate` or under `health`) + register `ZodValidationPipe` (or `nestjs-zod` equivalent) so invalid payloads fail and valid payloads succeed

### API test & build wiring

> Covers: AC10 — Jest + Supertest configured with passing examples

- [ ] [GREEN] Configure `jest.config` for unit vs e2e in `apps/api`; ensure `pnpm test` from root runs API tests via turbo

---

## Phase 4 — Next.js web app

> Deliverable: `apps/web` runs on page router; `/` uses Tailwind and imports `packages/ui`, `packages/types`, and `packages/utils`; `pnpm dev` starts api + web together. Commit after this phase.

### Next.js scaffold

> Covers: AC2 — `pnpm dev` starts both apps; AC4 — Hello World at `/` with Tailwind + Shadcn path; AC5 — imports from all shared packages

- [ ] [GREEN] Scaffold `apps/web` with Next.js **Pages Router**, TypeScript, `packages/tsconfig` + `packages/eslint-config` extends; workspace deps on `types`, `utils`, `ui`
- [ ] [GREEN] Configure Tailwind (`tailwind.config`, `postcss`, `globals.css`) with `content` paths including `packages/ui` source
- [ ] [GREEN] Initialize Shadcn in `apps/web` per spec notes (preflight / monorepo-friendly flags); align `components.json` with shared `packages/ui` if using alias imports
- [ ] [GREEN] Implement `pages/index.tsx`: Hello World text, Tailwind classes, import shared UI component, display a value from `packages/utils` and a type from `packages/types`

### Dev orchestration

> Covers: AC2 — concurrent dev

- [ ] [GREEN] Ensure root `pnpm dev` turbo task runs `apps/api` and `apps/web` dev servers with non-conflicting ports; document ports in README

---

## Phase 5 — CI, documentation, and acceptance sweep

> Deliverable: GitHub Actions runs on PR; README documents clone → install → compose → migrate → dev → test; all acceptance criteria verified. Commit after this phase.

### GitHub Actions

> Covers: AC12 — CI runs lint, typecheck, test on pull requests

- [ ] [GREEN] Add `.github/workflows/ci.yml` using `pnpm/action-setup` + `actions/setup-node` with pnpm cache, checkout, install, lint, typecheck, test
- [ ] [GREEN] ⚠️ If e2e or Prisma requires a database, add **Postgres service container** (or `turbo` filter to unit-only tests) so CI is deterministic — align with Phase 3 e2e expectations
- [ ] [GREEN] Ensure `prisma generate` runs in CI before `build` / `test` as required

### README & env examples

> Covers: AC1–12 documentation; edge case — missing `.env` called out in README

- [ ] [GREEN] Replace or author root `README.md`: prerequisites, `pnpm install`, `docker compose up -d`, copy `.env.example` → `.env` per app, migrate, seed, `pnpm dev`, `pnpm test`, `pnpm lint`
- [ ] [GREEN] Add `apps/api/.env.example` and `apps/web/.env.example` with commented keys (per-app env strategy from spec)

### Final verification

> Covers: all ACs

- [ ] [GREEN] Run full matrix locally: install, lint, typecheck, test, dev smoke; fix turbo pipeline caching if cross-app invalidation observed (see spec edge cases)

---

## ⚠️ Risk Areas

- **`packages/ui` + Tailwind + Shadcn across package boundary:** Misconfigured `content` globs or `transpilePackages` causes missing styles or broken HMR; verify in dev after Phase 4.
- **`packages/ui` in Nest:** React components must not be imported from `apps/api`; use a server-safe subpath or non-React export (see Phase 2).
- **CI without Postgres:** E2e tests that bootstrap Nest with Prisma may fail unless workflow provides `DATABASE_URL` and a running Postgres (or tests are split).
- **Turborepo `outputs` / caching:** Incorrect `outputs` for Next.js or Prisma client can cause stale builds; define per-task outputs explicitly.
- **Zod + Nest versioning:** `nestjs-zod` / `zod` major pairs must be compatible; lock versions in `apps/api`.

---

## 📋 Standards Applied

> No project rules were found in `.cursor/rules/`, `.claude/rules/`, `AGENTS.md`, `CLAUDE.md`, or `.cursorrules`. The checklist below uses sensible defaults for this repo; add `AGENTS.md` or `.cursor/rules/` later for project-specific standards.

- [ ] Prefer **public HTTP interface** in e2e tests; unit tests target controller-level public methods
- [ ] **No `any`** in new TypeScript — use explicit types or `unknown` + narrowing
- [ ] **Pin dependency versions** for toolchain packages (Turborepo, Prisma, Next) to avoid surprise CI breaks
- [ ] **Secrets only in `.env`** — never commit real credentials; `.env.example` documents keys only

---

## Acceptance Criteria Coverage

| Criterion | Covered by |
|-----------|------------|
| AC1 — `pnpm install` succeeds | Phase 1 |
| AC2 — `pnpm dev` starts api + web | Phase 1, Phase 4 |
| AC3 — `GET /health` `{ status: "ok" }` | Phase 3 > Health endpoint |
| AC4 — Web `/` Hello World + Tailwind + `packages/ui` | Phase 2 > ui, Phase 4 |
| AC5 — Shared packages importable from both apps | Phase 2 (incl. server-safe `ui` export), Phase 3 (api), Phase 4 (web) |
| AC6 — Docker Compose Postgres | Phase 3 > Local database |
| AC7 — Prisma `User` + migrate | Phase 3 > Local database |
| AC8 — `seed.ts` + `pnpm db:seed` | Phase 3 > Local database |
| AC9 — Jest + Supertest examples in api | Phase 3 > Health + API test wiring |
| AC10 — `pnpm test` runs both | Phase 3, Phase 5 |
| AC11 — `pnpm lint` / `pnpm typecheck` pass | Phase 1–5 (incrementally enforced) |
| AC12 — GitHub Actions on PR | Phase 5 > GitHub Actions |

---

## Completion Checklist

- [ ] All todos above checked off
- [ ] All acceptance criteria covered (see table above)
- [ ] `pnpm lint` passes with zero errors
- [ ] `pnpm build` passes
- [ ] `pnpm test` passes
- [ ] Manual: open `apps/web` `/` and confirm UI + shared component
- [ ] Manual: `curl` / browser `GET /health` on api port
- [ ] Code review done (`/code-review`)
