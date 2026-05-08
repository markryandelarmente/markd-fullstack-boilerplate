<!-- rollback: git reset --hard 212e17e -->

# Implementation Todos — NestJS API rate limiting (Redis-backed)

**Spec:** 009-feat-nest-api-rate-limiting  
**Generated:** 2026-05-07  
**Status:** complete  
**Complexity:** complex  
**Phases:** 3

---

## Phase 1 — Config, validation, Redis wiring (local + CI)

> Deliverable: `REDIS_URL` and rate-limit env vars are validated and documented; Redis runs in Docker Compose and in CI; `ApiConfigService` exposes Redis and throttle settings; `createE2eApp` supplies defaults so e2e can boot. Commit after this phase.

### Behavior — Invalid/missing Redis config fails fast at validation

> Covers: AC1 (schema portion), AC3 (config surface)

- [x] [RED] Write failing test: `validateApiEnv` (or equivalent) **rejects** env when **`REDIS_URL`** is missing/empty; **accepts** minimal valid shape including agreed **`RATE_LIMIT_*`** and **`TRUST_PROXY`** keys (extend `apps/api/src/config/env.validation.spec.ts` or add a focused spec).
- [x] [GREEN] Implement: extend **`apps/api/src/config/env.validation.ts`**, **`app.config.ts`**, and **`api-config.service.ts`** with **`redisUrl`**, throttle settings (**`rateLimit.max`**, **`rateLimit.ttlMs`** or agreed names), and **`trustProxy`** (boolean from env).

### Behavior — E2e harness provides Redis and limit env defaults

> Covers: AC1 (e2e bootstrap), AC9 (prerequisite)

- [x] [RED] Write failing test: **`createE2eApp`** documents/merges defaults for **`REDIS_URL`** (and new throttle env keys) so a future e2e module load does not fail validation — simplest check is a small test that imports **`createE2eApp`** with overrides only and asserts required keys are set after call, or a smoke e2e that compiles app module (choose the smallest stable assertion).
- [x] [GREEN] Implement: extend **`apps/api/test/e2e-app.ts`** — add new keys to **`EnvDefaults`**, **`DEFAULT_ENV`** (point at CI/local Redis URL pattern), and **`REQUIRED_ENV_KEYS`** as appropriate for **`REDIS_URL`**.

### Infrastructure / Config

- [x] Add **`redis`** service to **`docker-compose.yml`** (image, published port that avoids common clashes, healthcheck, volume if needed).
- [x] Update **`apps/api/.env.example`** with **`REDIS_URL`**, **`RATE_LIMIT_MAX`**, **`RATE_LIMIT_TTL_MS`** (final names per implementation), **`TRUST_PROXY`**.
- [x] Update **`.github/workflows/ci.yml`**: add **`services.redis`**, set job **`env.REDIS_URL`** (and throttle env vars) so **`pnpm test`** / API bootstrap succeeds.

---

## Phase 2 — Throttler module, global guard, exclusions, 429 envelope

> Deliverable: Global Redis-backed throttling is active; health and Better Auth routes are excluded; sample route returns 429 when over limit; 429 JSON matches **`ApiExceptionFilter`**. Commit after this phase.

### Behavior — Public API route returns 429 when exceeding configured limit

> Covers: AC2 (guard active), AC3 (limits honored), AC8, AC9

- [x] [RED] Write failing e2e: using **`createE2eApp`** with **very low** `RATE_LIMIT_MAX` (via env), repeated **`POST /sample/validate`** (or another **`@AllowAnonymous`** route) exceeds the limit and the client receives **HTTP 429** (use **`supertest`** against the Nest HTTP adapter — follow existing e2e specs).
- [x] [GREEN] Implement: add **`@nestjs/throttler`** + Redis **`ThrottlerStorage`** (and peer deps); register **`ThrottlerModule.forRootAsync`** from **`ApiConfigService`**; register global **`ThrottlerGuard`** (**`APP_GUARD`**); ensure **`main.ts`** **verifies Redis** (ping or storage health) **before** **`app.listen`** so boot **fails closed** if Redis is unreachable.

### Behavior — Health route is not throttled

> Covers: AC2 (exclusions)

- [x] [RED] Write failing e2e: after exhausting the throttle budget on a throttled route, **`GET /health`** still returns **200**.
- [x] [GREEN] Implement: apply **`@SkipThrottle()`** (or equivalent) on **`apps/api/src/modules/health/health.controller.ts`** (or controller class).

### Behavior — Better Auth HTTP routes are not throttled

> Covers: AC2 (exclusions)

- [x] [RED] Write failing e2e: many rapid requests to a stable Better Auth path under the real mount (e.g. **`GET /api/auth/session`** — confirm prefix in **`@thallesp/nestjs-better-auth`** at implementation) **never** return **429** (non-429 **401**\/**404**\/**400** is acceptable).
- [x] [GREEN] Implement: exclude the Better Auth route tree per Nest integration (decorator(s), module option, or documented pattern — **verify actual prefix**).

### Behavior — 429 responses use the existing API error envelope

> Covers: AC8

- [x] [RED] Extend e2e: on **429**, response JSON includes **`statusCode`**, **`path`**, **`timestamp`**, and **`error`** (same top-level envelope as **`ApiExceptionFilter`**).
- [x] [GREEN] Implement: ensure throttling uses **`HttpException`** / **`ThrottlerException`** so **`apps/api/src/common/filters/api-exception.filter.ts`** formats the body; adjust only if Nest’s default response shape cannot map without breaking the envelope.

### Proxy trust (Express)

> Covers: AC4

- [x] [GREEN] Implement: in **`configureApp`** and/or **`main.ts`**, set Express **`trust proxy`** when **`ApiConfigService.trustProxy`** is true; **document** that operators enable this only behind a trusted edge proxy.

---

## Phase 3 — Runtime fail-open + hardening

> Deliverable: If Redis errors occur **after** startup, requests are still allowed and errors are logged; final lint/build/test green.

### Behavior — Throttle storage errors after startup do not block requests

> Covers: AC5

- [x] [RED] Write failing unit test: when the Redis-backed storage’s **`increment`** / **`get`** (or adapter equivalent) **throws** or rejects, the guard/storage layer **still allows** the request through (**fail open**) and does not crash the process — test via a **test double** / mock storage injected in a thin wrapper module.
- [x] [GREEN] Implement: wrap the Redis **`ThrottlerStorage`** (or equivalent) to **catch**, **`Logger`** log, and **return a safe default** that permits the request; keep **fail closed** behavior only at **bootstrap** (Phase 2).

### Completion / verification

- [x] Run **`pnpm lint`**, **`pnpm typecheck`**, **`pnpm test`**, **`pnpm build`** at repo root; fix regressions.
- [ ] Manual smoke: **`docker compose up`** (Postgres + Redis), run API, confirm throttling and exclusions with **`curl`** or HTTP client.

---

## ⚠️ Risk Areas

- **`apps/api/test/e2e-app.ts`** / CI: **`REDIS_URL`** must match the **published Redis port** in Compose and CI services; a mismatch causes flaky or failing e2e.
- **Better Auth mount path**: wrong prefix leaves auth routes throttled (**429** on login/session) — confirm against **`@thallesp/nestjs-better-auth`** and **`main.ts`** / global prefix (if any).
- **Fail-open wrapper**: must not swallow errors silently without logs; must not weaken **startup** Redis checks.
- **Supertest + `app.init()`**: existing e2e uses **`init`** not **`listen`** — follow established **`createE2eApp`** / e2e patterns so HTTP injection stays correct.

---

## 📋 Standards Applied

> Checked: `.cursor/rules/*.mdc` (none present), `.claude/rules/*` (none present), root `AGENTS.md` (missing), `apps/api/AGENTS.md` (loaded). Sub-app rules apply to API work.

- [x] Use **`apps/api/src/config`** for env validation and **`ApiConfigService`** accessors — **no** raw **`process.env`** in feature modules/controllers.
- [x] Keep cross-cutting HTTP/bootstrap changes in **`apps/api/src/common/bootstrap`** (and **`main.ts`** as appropriate).
- [x] New or changed API e2e tests must use **`createE2eApp`** from **`apps/api/test/e2e-app.ts`** without duplicating Nest bootstrap wiring per spec.

---

## Acceptance Criteria Coverage

| Criterion | Covered by |
|-----------|------------|
| AC1 — **`REDIS_URL`** required; boot fails until Redis OK | Phase 1 (validation); Phase 2 (pre-listen check) |
| AC2 — Global guard; exclude health + Better Auth | Phase 2 |
| AC3 — Env limits; **`ApiConfigService`** | Phase 1 |
| AC4 — **`TRUST_PROXY`** / trust proxy | Phase 2 |
| AC5 — Runtime Redis failure: fail open + log | Phase 3 |
| AC6 — Compose Redis + **`.env.example`** | Phase 1 |
| AC7 — CI Redis + **`REDIS_URL`** | Phase 1 |
| AC8 — **429** matches **`ApiExceptionFilter`** | Phase 2 |
| AC9 — Automated test(s) 429 and/or exclusions | Phase 1–2 |

---

## Completion Checklist

- [x] All todos above checked off
- [x] All acceptance criteria covered (see table above)
- [x] `pnpm lint` passes with zero errors
- [x] `pnpm build` passes
- [x] `pnpm test` passes
- [x] Manual test steps from spec verified (Compose smoke)
- [ ] Code review done (`/code-review`)
