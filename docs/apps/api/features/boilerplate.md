# API boilerplate (NestJS)

## Role

Provides a NestJS HTTP API scaffold with shared config/bootstrap infrastructure, service-backed feature modules, health checks, a Zod-validated sample route, and Prisma wired for Postgres.

## User story

As a developer, I want a working API scaffold with tests and database tooling, so that I can add domain features without redoing infrastructure.

## User flow (API)

1. Client sends `GET /health` and receives `{ "status": "ok" }` (health is not counted toward HTTP rate limits).
2. Client sends `POST /sample/validate` with JSON `{ "name": string }`; invalid bodies receive `400`, valid bodies receive `200` with `{ ok: true, name }`. Excessive requests from the same client IP receive `429` (Redis-backed global limit; Better Auth routes under `/api/auth` are excluded).
3. With `DATABASE_URL`, `REDIS_URL`, and Postgres + Redis available, the app boots through the shared config/bootstrap layer; Prisma connects on module init and Redis is pinged before `listen`.

## Endpoints

- `GET /health` — Returns `{ status: "ok" }`.
- `POST /sample/validate` — Validates body with Zod; returns `{ ok: true, name: string }` on success.

## Current capabilities

- [x] Health JSON payload aligned with shared `HealthPayload` / types package
- [x] `config/`, `common/`, and feature-module layout under `apps/api/src`
- [x] Shared `ApiConfigService` centralizes validated env/config access
- [x] Global Zod validation pipe (`nestjs-zod`)
- [x] Shared HTTP bootstrap configures validation, CORS, and a consistent exception filter
- [x] Prisma service with Postgres adapter; migrations and seed stub
- [x] Prisma schema organized as native domain-based multi-file schema (`core`, `users`, `auth`) with zero migration drift
- [x] Thin controllers backed by feature services for `health` and `sample`
- [x] Jest unit test (health controller) and Supertest e2e (health + sample validate)
- [x] [[apps/api/features/mail]] — transactional mail (`MailerModule` / Resend + React Email) with required mail env at boot
- [x] Global HTTP rate limiting (`@nestjs/throttler`) with Redis storage, env-driven `RATE_LIMIT_MAX` / `RATE_LIMIT_TTL_MS`, `TRUST_PROXY` for Express `trust proxy`, fail-open storage on Redis errors after boot, exclusions for `/health` and `/api/auth/*`; local Compose + CI Redis; e2e uses logical Redis DB `15` and `FLUSHDB` per app boot

## Related specs

- 001-feat-turborepo-monorepo-boilerplate
- 004-feat-prisma-domain-schema-structure
- 006-feat-resend-mailer-react-email
- 009-feat-nest-api-rate-limiting

#module #api-boilerplate #done
