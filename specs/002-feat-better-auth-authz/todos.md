<!-- rollback: git reset --hard 308b3d3 -->

# Implementation Todos — Better Auth (Nest) + sessions + roles + web proof

**Spec:** 002-feat-better-auth-authz  
**Generated:** 2026-05-06  
**Status:** complete  
**Complexity:** complex  
**Phases:** 5

---

⚠️ **No project rules found.** Checked: `.cursor/rules/` (empty / no matching files), `.claude/rules/` (none), `AGENTS.md`, `CLAUDE.md`, `.cursorrules`. Standards below are inferred from the repo (Nest/Prisma/Next, `.env.example` conventions).

---

## Phase 1 — Database & Better Auth on Nest (cookie sessions)

> Deliverable: Migrated Prisma schema with Better Auth tables and **role** field; Nest mounts Better Auth HTTP routes; **CORS** + **trusted origins** for the web app; **sign-up / sign-in** establish an HTTP-only session cookie verifiable on a session/me-style public interface. Commit after this phase.

### Behavior 1 — Sign-up returns a session cookie (tracer bullet)

> Covers: AC1 (partial), AC6 (partial), AC9 (API owns DB)

- [x] [RED] Write failing e2e test (`apps/api/test/…`): **sign-up** request to the Better Auth **email/password** registration endpoint returns success (**2xx**) and response headers include **`Set-Cookie`** for the session (assert via Supertest; use stable request body shape from Better Auth docs).
- [x] [GREEN] Implement: add **`better-auth`**, **`@better-auth/prisma-adapter`**, Nest integration package (e.g. `nestjs-better-auth` or documented equivalent); merge/replace **`apps/api/prisma/schema.prisma`** with Better Auth models + **`role`** (`user` \| `admin`, default `user`); run **`prisma migrate`**; wire **`AuthModule`** in **`apps/api/src/app.module.ts`**; configure **`main.ts`** (**body parser** / raw body behavior **per integration docs**), **`NestFactory` CORS** (**origin** from env, **`credentials: true`**); env **`BETTER_AUTH_SECRET`** (or equivalent) read from **`apps/api/.env`**; mount Better Auth routes under stable prefix (e.g. **`/api/auth/*`**).

### Behavior 2 — Session cookie proves authenticated identity

> Covers: AC1 (partial), AC6 (partial)

- [x] [RED] Write failing e2e test: after **sign-up** (or **sign-in**), a **second request** to Better Auth **get session** / **session** endpoint using Supertest **cookie jar** (or parsed `Set-Cookie`) returns **2xx** with identity (**email** or **user id**) matching the registered user.
- [x] [GREEN] Implement: finish Better Auth **email/password** plugin config, **base URL** / **trustedOrigins** aligned with **`NEXT_PUBLIC_API_URL`** / web origin env; ensure cookie attributes work for **cross-origin** local dev.

### Infrastructure / Phase 1

- [x] Add **`apps/api`** dependencies and lockfile updates; document chosen **Better Auth route prefix** in code comments or internal README snippet.
- [x] ⚠️ **`apps/api/test/app.e2e-spec.ts`**: existing tests assume no global auth guard — if the Nest integration registers a **global guard**, explicitly mark **`GET /health`**, **`POST /demo/validate`**, and Better Auth routes as **public** / anonymous per integration patterns so existing e2e stays green.
- [x] **Iteration (2026-05-06):** Root **`pnpm test:watch`** → **`pnpm --filter @repo/api test:watch`** (not Turbo — Jest watch needs a TTY); **`apps/api`** **`test:watch`** runs Jest **`--watch`** on **`jest.config.cjs`** (unit only; full suite + e2e stays **`pnpm test`**).

---

## Phase 2 — Authorization (authenticated vs admin API routes)

> Deliverable: Sample **authenticated** and **admin-only** REST routes on Nest with correct **401 / 403 / 200** behavior verified by Supertest with cookies. Commit after this phase.

### Behavior 3 — Protected route rejects unauthenticated callers

> Covers: AC2, AC6

- [x] [RED] Write failing e2e test: **without** cookie, **`GET`** (or chosen verb) on **`/…/protected-sample`** (exact path TBD) returns **401** (or unified Nest unauthorized response used consistently).
- [x] [GREEN] Implement: **session/user** accessor from Better Auth integration (decorators or request pipeline); add **`ProtectedSampleController`** (or extend existing module); register route with **auth required**; keep **`GET /health`** public.

### Behavior 4 — Protected route accepts authenticated `user`

> Covers: AC2, AC6

- [x] [RED] Write failing e2e test: **with** session cookie for a **`user`** role account, protected sample route returns **200** (and trivial JSON body if applicable).
- [x] [GREEN] Implement: ensure **`role`** is readable on the session/user object used by guards.

### Behavior 5 — Admin route forbids `user`, allows `admin`

> Covers: AC3, AC6

- [x] [RED] Write failing e2e tests: (a) authenticated **`user`** → **`GET`** admin sample route returns **403**; (b) authenticated **`admin`** → **200**.
- [x] [GREEN] Implement: **`RolesGuard`** / **`@Roles('admin')`** (or equivalent); admin sample route module.

---

## Phase 3 — Web: register, login, protected & admin proof pages

> Deliverable: **`apps/web`** Pages Router routes for **register**, **login**, **protected**, **admin** proof UI; Better Auth **client** (or typed fetch helper) targeting **`NEXT_PUBLIC_API_URL`** (or equivalent) with **`credentials: 'include'`**; home page links to auth flows. Commit after this phase.

### Behavior 6 — Register and login pages call the API with credentials

> Covers: AC1 (partial), AC5, AC8 (partial), AC9

- [x] [GREEN] Implement: **`pages/register.tsx`** (or route folder) and **`pages/login.tsx`** — forms post to Better Auth endpoints on the API origin; surface success/error states; **no Prisma** in web.
- [x] [GREEN] Implement: shared **`lib/auth-client.ts`** (name as fits) wrapping **`better-auth`** client **`baseURL`** = public API URL.

### Behavior 7 — Protected and admin proof UX

> Covers: AC5

- [x] [GREEN] Implement: **`pages/protected.tsx`** — unauthenticated users redirected to **`/login`** or shown blocked state (pick one pattern and use consistently); authenticated **`user`** sees success content.
- [x] [GREEN] Implement: **`pages/admin.tsx`** (or **`/admin`**) — **`user`** sees **403**/forbidden message or redirect; **`admin`** sees success content (client may call admin sample API or infer via session role if exposed).

### Infrastructure / Phase 3

- [x] Update **`apps/web/.env.example`** with **`NEXT_PUBLIC_API_URL`** (and any client-side auth-related keys required).
- [x] Optional: add navigation links from **`pages/index.tsx`** to **`/login`**, **`/register`**, proof routes.

### Iteration (2026-05-06) — shadcn form convention

- [x] Install **`react-hook-form`**, **`@hookform/resolvers`** in `apps/web`; confirm `zod` is present.
- [x] Create **`apps/web/components/ui/card.tsx`** (shadcn `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`).
- [x] Create **`apps/web/components/ui/input.tsx`** (shadcn `Input`).
- [x] Create **`apps/web/components/ui/field.tsx`** (`Field`, `FieldGroup`, `FieldLabel`, `FieldDescription` primitives).
- [x] Rewrite **`pages/register.tsx`** using Card layout + `Field`/`FieldGroup` + `react-hook-form` + zod schema.
- [x] Rewrite **`pages/login.tsx`** using Card layout + `Field`/`FieldGroup` + `react-hook-form` + zod schema.

---

## Phase 4 — Optional admin seed & environment documentation

> Deliverable: Seed creates **admin** only when env vars present; otherwise no-op; **`apps/api/.env.example`** and **`apps/web/.env.example`** complete; feature notes updated. Commit after this phase.

### Behavior 8 — Optional seed admin

> Covers: AC4, AC8

- [x] [RED] Write failing test or scripted check: with **`SEED_ADMIN_EMAIL`** / **`SEED_ADMIN_PASSWORD`** (exact names TBD) **unset**, **`pnpm --filter @repo/api db:seed`** exits **0** and does **not** create partial records; with vars **set**, seed creates **one** **`admin`** user (idempotent or documented re-run behavior).
- [x] [GREEN] Implement: extend **`apps/api/prisma/seed.ts`** to hash password **via Better Auth–compatible** hashing or create user through documented API (avoid inconsistent password hashes).

### Behavior 9 — Document configuration

> Covers: AC8

- [x] [GREEN] Update **`apps/api/.env.example`**: **`DATABASE_URL`**, **`PORT`**, **`BETTER_AUTH_SECRET`**, web origin / **`CORS_ORIGIN`** (or multi-origin list), **`BETTER_AUTH_URL`** / **`AUTH_BASE_URL`** if required, optional **`SEED_ADMIN_*`**.
- [x] [GREEN] Update root **`README.md`** (minimal subsection): auth dev setup, cookie cross-origin note, seed admin usage.
- [x] [GREEN] Add **`docs/apps/api/features/auth.md`** and **`docs/apps/web/features/auth.md`** per repo workflow (capabilities checklist aligned with spec).

---

## Phase 5 — API-only test strategy cleanup

> Deliverable: Playwright/web test artifacts removed; CI and scripts focus on API-first verification. Commit after this phase.

### Behavior 10 — Remove web Playwright test surface

> Covers: AC7 (iteration scope update)

- [x] ~~[RED] Add Playwright (**`apps/web`** or repo root per convention): failing specs for **register** → **login** → **`/protected`** shows authenticated content; use **`baseURL`** **`http://localhost:3000`** and API **`http://localhost:4000`** (or env); rely on **`credentials`** and stable **`data-testid`** / roles where needed.~~ — superseded by iteration: remove web Playwright coverage
- [x] [GREEN] Remove Playwright test files/config from `apps/web` (`test/e2e/*`, `playwright.config.ts`) and confirm no `test-results` artifacts are produced in workspace.

### Behavior 11 — Remove Playwright-driven CI/script paths

> Covers: AC7 (iteration scope update)

- [x] ~~[RED] Write Playwright spec: **`user`** cannot access admin proof (message/redirect); **`admin`** (via **seeded credentials** from CI env) **can** access admin proof page or admin API indicator — choose one stable assertion documented in test header.~~ — superseded by iteration: remove web Playwright coverage
- [x] [GREEN] Revert root/web test scripts to API-focused defaults (`pnpm test` / `pnpm test:watch`) and remove Playwright-specific commands.
- [x] [GREEN] Update CI workflow to remove Playwright browser install/run requirements while keeping API migration + seed + Jest/Supertest checks stable.

### Infrastructure / Phase 5

- [x] ~~Add **`playwright`** dependency and **`pnpm exec playwright install`** (or **`playwright install --with-deps`**) in CI **before** e2e.~~ — superseded by iteration: remove web Playwright coverage
- [x] ~~⚠️ Update **`.github/workflows/ci.yml`** (and **`turbo.json`** / root **`package.json`** if needed): start **Postgres** (existing), **migrate**, run **API** and **web** in background, wait for **TCP/HTTP ready**, run Playwright; fail job on flake retries exceeded.~~ — superseded by iteration: CI should remain API-focused
- [x] ~~Replace **`apps/web`** noop **`test`** script with **`playwright test`** **or** add root **`test:e2e`** — align **`pnpm test`** contract with turbo graph **without breaking** existing **`@repo/api`** Jest (may split **`test`** vs **`test:e2e`** at root).~~ — superseded by iteration: restore API-focused test scripts

---

## ⚠️ Risk Areas

- **`apps/api/test/app.e2e-spec.ts`** / **`beforeEach` app bootstrap**: global Better Auth guard may break **`GET /health`** and **`POST /demo/validate`** unless explicitly anonymous — adjust tests/modules accordingly.
- **`apps/api/prisma/schema.prisma`** existing **`User`** model: migration reconciliation with Better Auth models may require **data-loss** migration in dev — backup note for implementers.
- **Cross-origin cookies** (`localhost:3000` → `localhost:4000`): **`SameSite`**, **`Secure`**, and **trustedOrigins** misconfiguration causes flaky Playwright — verify env-driven origins.
- **Password hashing in seed**: must match Better Auth’s credential storage or admin cannot log in.
- **CI runtime**: Playwright job duration and **port** collisions — use explicit **`PORT`** env and health-check waits.

---

## 📋 Standards Applied

> Inferred from repo patterns (no `.cursor/rules` / `AGENTS.md` found).

- [ ] **Secrets** documented only in **`.env.example`** — never commit real `.env` values.
- [ ] **API** remains the **only** Postgres/Prisma surface (`apps/web` **must not** add a DB client).
- [ ] **401 vs 403**: unauthenticated → **401**, authenticated wrong role → **403** (unless Nest integration dictates a single shape — document consistency).
- [ ] **Public interfaces for tests**: Supertest for HTTP API; Playwright for browser flows — avoid testing internal Nest providers directly.

---

## Acceptance Criteria Coverage

| Criterion | Covered by |
|-----------|------------|
| AC1 — Sign-up/sign-in, cookie session, no verification gate | Phase 1 > Behaviors 1–2; Phase 3 > Behavior 6 |
| AC2 — Protected API **401** / authenticated **200** | Phase 2 > Behaviors 3–4 |
| AC3 — Admin API **403** for user, **200** for admin | Phase 2 > Behavior 5 |
| AC4 — Optional seed admin | Phase 4 > Behavior 8 |
| AC5 — Web register/login + protected + admin proof pages | Phase 3 > Behaviors 6–7; Phase 5 verifies |
| AC6 — Jest/Supertest auth + session + role routes | Phase 1–2 |
| AC7 — API-only auth verification in CI | Phase 5 |
| AC8 — `.env.example` files | Phase 3–4 |
| AC9 — No Postgres from web | Phase 3 > Behavior 6 (explicit); architecture review |

---

## Completion Checklist

- [x] All todos above checked off
- [ ] All acceptance criteria covered (see table above)
- [ ] `pnpm lint` passes with zero errors
- [ ] `pnpm build` passes
- [ ] `pnpm test` (and any new **`test:e2e`**) passes locally and in CI
- [ ] Manual smoke: register → login → protected → logout if implemented → admin with seeded user
- [ ] Code review done (`/code-review`)
