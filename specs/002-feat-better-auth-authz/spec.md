# Better Auth: sessions, roles, and end-to-end proof (Nest + Next)

**Type:** feature  
**Status:** done  
**Created:** 2026-05-06  
**Branch:** feature/better-auth-authz

---

## Overview

Add **authentication and authorization** with **Better Auth** running **only in `apps/api` (NestJS)**. The API remains the single Prisma/Postgres owner. The web app uses **HTTP-only session cookies** and **credentialed** cross-origin requests. **Sign-in is email + password only** in v1. **Authorization** is **role-based** (`user` | `admin`) enforced in Nest. The web app ships **register/login** plus **protected** and **admin-only** proof pages. **API e2e tests** cover the critical paths; **email verification**, **password reset**, **OAuth**, and web Playwright coverage are out of scope for v1.

## Goals

- Mount Better Auth on Nest with the Prisma adapter; persist auth tables and sessions in the existing database pipeline (`apps/api/prisma`).
- Expose a clear CORS + **trusted origin** story for local dev and production (cookie-based sessions from `apps/web` to the API).
- Enforce **authentication** and **role-based authorization** in Nest (guards/decorators as appropriate for the chosen integration).
- Deliver minimal but real **web flows** with verification focused on **API e2e tests** in CI.

## Acceptance Criteria

- [ ] A user can **sign up** and **sign in** with email and password; the session is established via **cookie** set by the API; sign-in works with **no** mandatory email verification in v1.
- [ ] Unauthenticated calls to a **sample protected** API route return **401** (or the project-consistent unauthenticated response); authenticated `user` role succeeds.
- [ ] A **role-guarded** API route returns **403** (or consistent forbidden response) for an authenticated **user**; returns **200** for **admin**.
- [ ] **Optional seed**: when configured env vars are present, `pnpm --filter @repo/api db:seed` creates an **admin** user (documented credentials pattern); when absent, seed does not fail and does not create an admin.
- [ ] `apps/web` includes **register** and **login** pages that talk to the API’s Better Auth routes; includes a **protected** page (unauthenticated users are redirected or blocked per chosen UX) and an **admin-only** page that demonstrates non-admin cannot access it.
- [ ] **Jest/Supertest** (existing API harness) covers auth + session + at least one role-protected route using cookies as appropriate.
- [ ] **API e2e tests** remain the canonical test surface for auth/session/role behavior in CI; no web Playwright suite is required in this iteration.
- [ ] `apps/api/.env.example` and `apps/web/.env.example` document new variables (API base URL for web, Better Auth secrets, CORS/trusted origins, optional seed admin vars).
- [ ] No **direct Postgres** usage from `apps/web`; DB access remains only through `apps/api`.

## Scope

### In Scope

- Better Auth instance hosted on **Nest**; **Prisma** migrations for Better Auth models and **role** storage aligned with Better Auth’s user model.
- **Cookie session** transport; Nest **CORS** allowing the web **origin** with **credentials**; **trusted origins** / Better Auth base URL configuration for dev and prod patterns.
- **Email + password** authentication only (Better Auth email/password plugin as applicable).
- **Roles**: `user` and `admin` on the user record (or equivalent supported by Better Auth + Prisma); Nest enforcement for protected and admin routes.
- **Web UI**: register, login, protected proof page, admin-only proof page (scope **B** from discovery).
- **Tests**: extended **API** e2e coverage (auth, session, and role behavior) as the primary verification surface.
- **Optional admin seed** via env-driven credentials.

### Out of Scope

- **OAuth** / social login.
- **Mandatory email verification** and **password reset** flows (may be listed as follow-ups).
- **Fine-grained RBAC** beyond a single **role** enum.
- **Rate limiting**, **CAPTCHA**, **account lockout** (optional notes only).
- **Bearer-token–first** API access (cookies are the v1 standard; document extension points only if useful).

## Technical Design

### Affected Areas

- `apps/api` — Nest bootstrap (`main.ts` / body parser / CORS), new auth module wiring (e.g. community Nest + Better Auth integration), Prisma schema and migrations, seed, existing e2e setup.
- `apps/web` — new pages for auth and proof routes, Better Auth **client** configured to use the **API base URL**, env for public API URL.
- Root **`pnpm` / Turborepo / CI** — keep CI focused on Postgres + migrate + API-oriented test gates; **`pnpm test:watch`** at the repo root runs **`pnpm --filter @repo/api test:watch`** (Jest **unit** watch only; not via Turbo so **stdin/TTY** reaches Jest for interactive keys; e2e remains **`pnpm test`** / CI).

### Data / Schema Changes

- Integrate Better Auth’s **Prisma** schema requirements (session, account, verification tables, etc.) via official generator/CLI or documented manual merge.
- Reconcile the existing minimal `User` model in `apps/api/prisma/schema.prisma` with Better Auth’s user shape (migration may expand or replace fields; **must** support **role** `user` | `admin` with default `user` for self-service sign-up).
- New migration(s) under `apps/api/prisma/migrations/`; `prisma migrate deploy` remains valid in CI.

### API Changes

- New **Better Auth HTTP routes** mounted on Nest (path prefix documented, e.g. `/api/auth/*`—exact prefix is an implementation choice but must be stable and referenced by the web client).
- **New sample routes** (or adapted existing routes) demonstrating **AuthGuard** / **session** and **RolesGuard** (or equivalent): one **authenticated**, one **admin-only**. Existing `GET /health` stays public unless explicitly changed in implementation (prefer leaving health public).
- **CORS**: allow configured web origin(s), `credentials: true`, expose headers Better Auth needs.

### Dependencies

- **`better-auth`** and **`@better-auth/prisma-adapter`** (versions pinned per implementation).
- Nest integration package (e.g. community **`nestjs-better-auth`** or current recommended integration)—record exact package in implementation and lockfile.
- **`better-auth` client** (or documented fetch patterns) in `apps/web` for sign-up/sign-in and session reads.
- **`react-hook-form`**, **`@hookform/resolvers`**, **`zod`** in `apps/web` for form state and validation.

### Web Form Convention (`apps/web`)

All forms must use the **shadcn + react-hook-form** pattern (documented in `apps/web/AGENTS.md`):
- **Layout**: `Card` / `CardHeader` / `CardContent`
- **Fields**: `Field` / `FieldGroup` / `FieldLabel` / `FieldDescription` from `@/components/ui/field`
- **Inputs**: `Input` from `@/components/ui/input`
- **State & validation**: `useForm` + zod schema + `@hookform/resolvers/zod`
- No manual `useState` per-field pattern.

## Edge Cases & Error Handling

- **Cross-origin local dev** (e.g. `localhost:3000` → `localhost:<api>`): document required **trustedOrigins**, cookie **`SameSite`** behavior, and use of **HTTPS** in production (`Secure` cookies).
- **Missing/invalid session cookie**: protected API returns **401**; web proof page redirects to login or shows unauthenticated state—behavior documented and covered by tests.
- **Admin route as `user`**: **403** from API; admin proof page shows forbidden or redirects—consistent with app patterns.
- **Seed admin env partial**: spec requires seed either creates a valid admin or skips—no half-created users.
- **CI**: API e2e should remain deterministic with migrated DB state and explicit seed behavior where needed.

## Open Questions

- None for v1 (resolved in discovery). Optional: exact Better Auth **route prefix** and Nest **global guard** defaults (implement and document in code/README).

## Notes

- Architecture constraint from `docs/architecture.md`: **database access only through `apps/api`**—Better Auth persistence stays in the API Prisma schema.
- Follow Better Auth + Prisma 7 docs for CLI/schema generation and adapter configuration.
- After implementation, update feature notes under `docs/apps/api/features/` and `docs/apps/web/features/` (e.g. `auth.md`) per repo workflow.

## Revision History

| Date | Change |
|------|--------|
| 2026-05-06 | Iteration: remove web Playwright test requirement and switch to API-only auth verification in CI. |
| 2026-05-06 | **`pnpm test:watch`**: root runs **`pnpm --filter @repo/api`** Jest **`--watch`** on unit tests (Turbo skipped so watch keystrokes get a TTY); e2e still **`pnpm test`**. |
| 2026-05-06 | **Web App Router migration**: `apps/web` routes moved from `pages/` to `app/`; project rules now require App Router route files and `next/navigation`. |
| 2026-05-06 | **Web form convention**: all `apps/web` forms must use shadcn Card/Field layout + `react-hook-form` + zod validation; convention documented in `apps/web/AGENTS.md`; register and login route files refactored accordingly. |
