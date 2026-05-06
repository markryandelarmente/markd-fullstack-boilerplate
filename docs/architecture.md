# Architecture

## System overview

This repository is a **Turborepo + PNPM** monorepo. A **Next.js** app (`apps/web`) serves the browser; a **NestJS** app (`apps/api`) is the only service that talks to **Postgres** through **Prisma**. Shared libraries under `packages/` give both apps consistent types, small utilities, UI primitives, and toolchain configs. **GitHub Actions** runs install, Prisma steps against a service Postgres, lint, typecheck, test, and build on pull requests and `main`.

## Apps

| App | Role |
|-----|------|
| **Web** (`apps/web`) | App Router UI, Tailwind, and consumption of `@repo/ui`, `@repo/types`, and `@repo/utils`. Optional future calls to the API via HTTP (e.g. `NEXT_PUBLIC_API_URL`). |
| **API** (`apps/api`) | HTTP API (NestJS) with shared `config/`, `common/`, and feature-module structure, global Zod validation (`nestjs-zod`), consistent HTTP error envelopes, and Prisma + `@prisma/adapter-pg` to Postgres. Owns migrations and seed under `apps/api/prisma/`. |

Feature-level notes: [[apps/web/features/boilerplate]], [[apps/api/features/boilerplate]].

## Packages

| Package | Role |
|---------|------|
| `packages/types` | Shared TypeScript types (e.g. health payloads). Consumed by API and web as source. |
| `packages/utils` | Shared pure helpers; built to `dist/` for consumers. |
| `packages/ui` | Shared React components; **`@repo/ui/server`** string export for Nest so the API never loads React/DOM. |
| `packages/eslint-config` | Flat ESLint presets (base, Nest, Next). |
| `packages/tsconfig` | Shared `tsconfig` bases (e.g. `base`, `nest`, `next`). |

## Data flow

```text
Browser → Next.js (apps/web)
              ↓ (optional REST/JSON, not required by the starter home page)
          NestJS (apps/api) → Prisma → Postgres
```

- **Postgres** is expected for local dev via root **`docker-compose.yml`** (host port **55432**).
- **Prisma ORM 7**: CLI URL and migrations are driven by **`apps/api/prisma.config.ts`**; the schema datasource does not embed `url`. Runtime `PrismaClient` uses **`DATABASE_URL`** and the pg adapter.

## API structure

`apps/api/src` is organized by responsibility:

- `config/` owns env validation, typed config loading, and the shared `ApiConfigService`.
- `common/` owns bootstrap and cross-cutting HTTP concerns such as the shared exception filter.
- `modules/` owns feature code (`auth`, `health`, `sample`) with thin controllers and injectable services.
- `prisma/` owns the application Prisma service/module used by both Nest providers and Better Auth wiring.

The runtime flow is:

```text
ConfigModule + ApiConfigService
    ↓
AppModule
    ├─ common bootstrap (pipes, filter, CORS)
    ├─ ApiAuthModule → Better Auth + shared PrismaService
    ├─ HealthModule → HealthController → HealthService
    └─ SampleModule → SampleController → SampleService
```

## Build and task graph

- **Turborepo** (`turbo.json`) orchestrates `dev`, `build`, `lint`, `typecheck`, and `test`. Package builds use **`dependsOn: ["^build"]`** where appropriate so dependents see built artifacts (e.g. `@repo/utils` `dist/`).
- **`dev`** depends on **`^build`** so workspace libraries compile before Next/Nest watch processes start.
- **CI** (`.github/workflows/ci.yml`) sets **`DATABASE_URL`** for a **Postgres 16** service, runs **`prisma generate`**, **`prisma migrate deploy`**, then the same root scripts as local quality gates.

## Key decisions

- **Monorepo boundary:** UI and non-React exports are split in `@repo/ui` so the API stays free of React.
- **Env per app:** `.env` files live next to each app (`apps/api`, `apps/web`), not at the repo root, to avoid accidental cross-app leakage.
- **Boilerplate scope:** No production deploy pipeline; health + sample validation routes illustrate patterns.

## Constraints

- **Database access** is only through **`apps/api`** (Prisma). The web app must not connect to Postgres directly.
- **Secrets and real credentials** belong in **`.env`** (gitignored); **`*.env.example`** documents keys only.
- **E2E tests** in the API assume a reachable Postgres when **`DATABASE_URL`** is set (local Compose port **55432** vs CI **5432**).
