# NestJS API rate limiting (Redis-backed)

**Type:** feature  
**Status:** done  
**Created:** 2026-05-07  
**Branch:** feature/nest-api-rate-limiting

---

## Overview

Add **global HTTP rate limiting** to the Nest API using **`@nestjs/throttler`** with a **Redis-backed** store so limits are **consistent across multiple app replicas**. **Local development** gains a **Redis service in Docker Compose**. Limits and proxy behavior are **driven by environment variables** validated through the existing config layer. **Health checks** and **Better Auth routes** are excluded from throttling so probes and session flows are not starved by the same bucket as general API traffic.

## Goals

- Protect the API with a **default** request budget per client identity, without requiring per-route wiring for the common case.
- Use **Redis** as the throttle store so horizontal scaling does not multiply effective quotas per replica.
- Keep **operational clarity**: configurable limits, documented env vars, and CI/local parity for Redis availability.

## Acceptance Criteria

- [x] **`REDIS_URL`** is **required** at application bootstrap (Zod/env validation); the API **does not listen** until Redis connectivity required for throttling is verified (fail closed at startup).
- [x] **Global `ThrottlerGuard`** applies to all routes **except** documented exclusions: the **health** route(s) (e.g. `GET /health`) and the **Better Auth HTTP mount** (prefix must match the live integration—**confirm at implementation**, typically **`/api/auth`** per existing auth spec/docs).
- [x] Default limit is configured from env (names to finalize in implementation, e.g. **`RATE_LIMIT_MAX`** and **`RATE_LIMIT_TTL_MS`**) and exposed via **`ApiConfigService`** (no raw `process.env` in feature code).
- [x] **`TRUST_PROXY`** (or agreed name): when enabled, the app sets Express **`trust proxy`** appropriately so throttler **client identity** uses the **real client IP** behind reverse proxies; when disabled, behavior matches **direct connection** semantics (per user choice **A**).
- [x] If Redis becomes **unreachable after startup**, throttling **fails open**: requests are **allowed**, errors are **logged**, and service stays available (user choice **C** for runtime behavior).
- [x] **`docker-compose.yml`** includes a **`redis`** service (image, port published to host, healthcheck) and **`apps/api/.env.example`** documents **`REDIS_URL`** and new rate-limit / proxy env vars.
- [x] **GitHub Actions CI** defines a **Redis service** (or equivalent) and sets **`REDIS_URL`** so `pnpm test` / API bootstrap jobs that need Redis continue to pass.
- [x] Responses when limited return **HTTP 429** in a shape consistent with existing **`ApiExceptionFilter`** (Nest `ThrottlerException` / `HttpException` path).
- [x] **Automated test(s)** prove at least one of: excluded routes are not blocked when limits are exceeded elsewhere, or over-limit requests receive **429** (prefer **e2e** using existing `createE2eApp` if Redis can be provided in test env; otherwise document the gap in **Open Questions** and add a focused integration-style test).

## Scope

### In Scope

- Nest **`ThrottlerModule`** registration (async factory from config), **`ThrottlerStorage`** backed by Redis (package choice at implementation—must support Nest 11 and the chosen Redis client).
- **`docker-compose.yml`** Redis service for local dev; CI Redis wiring.
- Config: **`env.validation.ts`**, **`app.config.ts`**, **`api-config.service.ts`** accessors as needed.
- **`main.ts`** / **`configureApp`**: **`trust proxy`** wiring tied to **`TRUST_PROXY`** (or agreed env name).
- **`@SkipThrottle()`** (or equivalent) on **Health** controller and Better Auth–mounted routes only as needed to meet exclusion requirements.

### Out of Scope

- **Per-route** `@Throttle()` tiers (e.g. stricter limits on specific controllers) unless needed minimally to satisfy exclusions—**no** broad example surface.
- **User-ID–based** throttling (vs IP / request identity) and **distributed tracing** of throttle keys.
- **CAPTCHA**, account lockout, or WAF—only API rate limiting.
- **Redis** for anything other than throttling (caching, sessions, queues).

## Technical Design

### Affected Areas

- `apps/api/package.json` — `@nestjs/throttler`; Redis storage adapter + Redis client dependency as required by chosen adapter.
- `apps/api/src/app.module.ts` (or dedicated `RateLimitModule` if cleaner) — import **`ThrottlerModule.forRootAsync`**, register global guard.
- `apps/api/src/common/bootstrap/configure-app.ts` and/or `apps/api/src/main.ts` — **trust proxy**.
- `apps/api/src/config/*` — new env keys, typed config.
- `apps/api/src/modules/health/*` — skip throttle on controller or routes.
- Better Auth integration module / route registration — ensure auth prefix is excluded (**verify actual path** in `@thallesp/nestjs-better-auth` at implementation).
- `docker-compose.yml` — Redis service.
- `.github/workflows/ci.yml` — Redis service + env.
- `apps/api/.env.example` — new variables.
- `apps/api/test/*` — e2e or integration coverage as per acceptance criteria.

### Data / Schema Changes

None.

### API Changes

- **429 Too Many Requests** on throttled routes (standard semantics). Optional **RateLimit-\*** response headers if the chosen stack exposes them without custom middleware bloat—**not required** for v1.

### Dependencies

- **Redis** (runtime + CI + Docker Compose).
- **`@nestjs/throttler`** and a **Redis storage** implementation compatible with the Nest version in `apps/api`.

## Edge Cases & Error Handling

- **Startup**: missing **`REDIS_URL`**, invalid Redis URL, or unreachable Redis → **do not start** serving HTTP (fail closed).
- **Runtime Redis errors** (timeouts, connection drop): **fail open**, log at appropriate level, avoid taking the whole API down.
- **Excluded routes**: must remain reachable under abusive global traffic to the rest of the API (health still 200; auth endpoints still functional for legitimate clients).
- **IPv6 / unknown client**: implementation should follow **`@nestjs/throttler`** defaults for tracker key; document behavior if IP cannot be determined.
- **Multiple proxies**: **`trust proxy`** configuration should follow Express/Nest guidance for the deployment model; document that operators must enable **`TRUST_PROXY`** only when the edge proxy **strips or overwrites** untrusted `X-Forwarded-For`.

## Open Questions

- Exact **npm packages** for Redis-backed storage with **Nest 11** (confirm maintenance and peer deps at implementation time).
- Whether **e2e** tests will use **Testcontainers**, a **job-level Redis service** only (CI), or **mocked storage** for unit-level tests—pick the smallest approach that satisfies the acceptance criterion without flakiness.

## Notes

- Decisions from scoping: **global default + exclusions (health + Better Auth)**; **Redis** store; **Docker Compose Redis**; **fail closed startup / fail open runtime**; **env-configurable trust proxy**; **env-driven default limits**.
- Existing error envelope: `ApiExceptionFilter` wraps **`HttpException`** responses—ensure throttled responses remain **`HttpException`**-based so JSON shape stays consistent.
- Next step after spec approval: run **`/create-todos`** to plan implementation phases.
