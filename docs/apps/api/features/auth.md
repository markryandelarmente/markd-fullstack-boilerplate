# Auth (API)

## Role

Provides Better Auth session-based authentication and role-based authorization (`user` and `admin`) for the NestJS API, with API e2e as the canonical verification surface.

## User story

As an application client, I want to sign up/sign in and access protected API routes based on my role, so that only authenticated and authorized users can access sensitive endpoints.

## User flow (API)

1. Client calls `POST /api/auth/sign-up/email` or sign-in endpoints and receives a session cookie.
2. Client calls `GET /api/auth/get-session` with the cookie to retrieve the authenticated user/session.
3. Client calls `GET /sample/protected`; unauthenticated requests return `401`, authenticated requests return `200`.
4. Client calls `GET /sample/admin`; authenticated non-admin requests return `403`, admin requests return `200`.

## Endpoints

- `POST /api/auth/sign-up/email` — Creates an email/password account and sets session cookie.
- `GET /api/auth/get-session` — Returns current session/user from cookie.
- `GET /sample/protected` — Requires authenticated session.
- `GET /sample/admin` — Requires authenticated session with `role=admin`.

## Current capabilities

- [x] Better Auth mounted at `/api/auth/*` with Prisma adapter
- [x] Auth wiring isolated in `apps/api/src/modules/auth` instead of root-level runtime files
- [x] Email/password auth enabled with cookie sessions
- [x] Role field (`user`/`admin`) on users and admin-only authorization route
- [x] Better Auth shares the app-owned Prisma service and validated config layer
- [x] Auth + authz e2e coverage with Supertest and cookie-based flows
- [x] Shared API e2e bootstrap module (`createE2eApp`) centralizes test app initialization, env defaults/validation, and shared HTTP bootstrap setup
- [x] Optional env-driven admin seed (`SEED_ADMIN_EMAIL` + `SEED_ADMIN_PASSWORD`)
- [x] API-only CI auth verification strategy cleanup completed (no web Playwright dependency)

## Related specs

- 002-feat-better-auth-authz
- 003-feat-api-e2e-bootstrap-module

#module #api-auth #done
