# API boilerplate (NestJS)

## Role

Provides a minimal NestJS HTTP API with health checks, a Zod-validated sample route, and Prisma wired for Postgres.

## User story

As a developer, I want a working API scaffold with tests and database tooling, so that I can add domain features without redoing infrastructure.

## User flow (API)

1. Client sends `GET /health` and receives `{ "status": "ok" }`.
2. Client sends `POST /sample/validate` with JSON `{ "name": string }`; invalid bodies receive `400`, valid bodies receive `200` with `{ ok: true, name }`.
3. With `DATABASE_URL` set and Postgres available, the app boots and Prisma connects on module init.

## Endpoints

- `GET /health` — Returns `{ status: "ok" }`.
- `POST /sample/validate` — Validates body with Zod; returns `{ ok: true, name: string }` on success.

## Current capabilities

- [x] Health JSON payload aligned with shared `HealthPayload` / types package
- [x] Global Zod validation pipe (`nestjs-zod`)
- [x] Prisma service with Postgres adapter; migrations and seed stub
- [x] Prisma schema organized as native domain-based multi-file schema (`core`, `users`, `auth`) with zero migration drift
- [x] Jest unit test (health controller) and Supertest e2e (health + sample validate)

## Related specs

- 001-feat-turborepo-monorepo-boilerplate
- 004-feat-prisma-domain-schema-structure

#module #api-boilerplate #done
