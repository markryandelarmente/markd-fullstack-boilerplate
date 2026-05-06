# Turborepo Monorepo Boilerplate

**Type:** feature  
**Status:** done  
**Created:** 2026-05-03  
**Branch:** feature/turborepo-monorepo-boilerplate

---

## Overview

Set up a production-ready monorepo boilerplate using Turborepo and PNPM workspaces. The boilerplate provides a fully wired project scaffold — with a NestJS API, a Next.js frontend, shared packages, Prisma + Postgres via Docker, testing infrastructure, and CI/CD — so any new project can fork it and start building features immediately without spending time on tooling setup.

## Goals

- Eliminate repeated project scaffolding work by providing a battle-tested monorepo starting point
- Enforce code quality from day one via shared ESLint, TypeScript configs, and GitHub Actions CI
- Make local development frictionless with Docker Compose for Postgres and clear per-app `.env` conventions

## Acceptance Criteria

- [x] `pnpm install` succeeds from the repo root with no errors
- [x] `pnpm dev` (via Turborepo) starts both `apps/api` and `apps/web` concurrently
- [x] `apps/api` exposes a `GET /health` endpoint returning `{ status: "ok" }`
- [x] `apps/web` renders a Hello World page at `/` using TailwindCSS and a component from `packages/ui`
- [x] `packages/types`, `packages/utils`, `packages/ui`, `packages/eslint-config`, `packages/tsconfig` are importable from both apps
- [x] `docker compose up` starts a local Postgres instance that Prisma can connect to
- [x] Prisma schema has a placeholder `User` model and `prisma migrate dev` runs without errors
- [x] `prisma/seed.ts` stub exists and runs via `pnpm db:seed`
- [x] `pnpm test` runs Jest unit tests and Supertest e2e tests in `apps/api`, with one passing example of each
- [x] `pnpm lint` and `pnpm typecheck` pass across all apps and packages
- [x] GitHub Actions workflow runs lint, type-check, and tests on every pull request

## Scope

### In Scope

- Turborepo + PNPM workspace configuration
- `apps/api` — NestJS app scaffold (health endpoint, Zod validation pipe, Prisma module wired)
- `apps/web` — Next.js app scaffold (App Router, TailwindCSS, ShadcnUI initialized, Hello World page)
- `packages/ui` — shared ShadcnUI component library stub
- `packages/types` — shared TypeScript type definitions stub
- `packages/utils` — shared utility functions stub
- `packages/eslint-config` — shared ESLint config (base + Next.js + NestJS variants)
- `packages/tsconfig` — shared `tsconfig.json` base configs
- Prisma setup with `User` model, Docker Compose for Postgres, seed script stub
- Jest + Supertest test setup in `apps/api` with one unit test and one e2e test example
- GitHub Actions CI workflow (lint, typecheck, test on PR)
- Root-level `README.md` with setup instructions
- `.env.example` files per app

### Out of Scope

- Authentication / authorization implementation
- Any business-logic features
- Deployment pipeline (Docker image push, cloud deploy)
- Shared `packages/env` Zod validation package
- Admin app or additional frontend apps

## Technical Design

### Affected Areas

```
/
├── apps/
│   ├── api/                     # NestJS backend
│   │   ├── src/
│   │   │   ├── app.module.ts
│   │   │   ├── main.ts
│   │   │   ├── common/
│   │   │   │   ├── bootstrap/
│   │   │   │   │   └── configure-app.ts
│   │   │   │   └── filters/
│   │   │   │       └── api-exception.filter.ts
│   │   │   ├── config/
│   │   │   │   ├── api-config.module.ts
│   │   │   │   ├── api-config.service.ts
│   │   │   │   ├── app.config.ts
│   │   │   │   └── env.validation.ts
│   │   │   ├── modules/
│   │   │   │   ├── auth/
│   │   │   │   │   ├── allow-anonymous.decorator.ts
│   │   │   │   │   └── auth.module.ts
│   │   │   │   ├── health/
│   │   │   │   │   ├── health.controller.spec.ts
│   │   │   │   │   ├── health.controller.ts
│   │   │   │   │   ├── health.module.ts
│   │   │   │   │   └── health.service.ts
│   │   │   │   └── sample/
│   │   │   │       ├── dto/
│   │   │   │       │   └── validate-body.dto.ts
│   │   │   │       ├── sample.controller.ts
│   │   │   │       ├── sample.module.ts
│   │   │   │       └── sample.service.ts
│   │   │   └── prisma/
│   │   │       ├── prisma.module.ts
│   │   │       └── prisma.service.ts
│   │   ├── test/
│   │   │   ├── app.e2e-spec.ts
│   │   │   ├── auth.e2e-spec.ts
│   │   │   ├── authz.e2e-spec.ts
│   │   │   └── e2e-app.ts
│   │   ├── prisma/
│   │   │   ├── schema/
│   │   │   └── seed.ts
│   │   ├── .env.example
│   │   ├── jest.config.cjs
│   │   └── package.json
│   └── web/
│       ├── app/
│       │   ├── layout.tsx
│       │   └── page.tsx
│       ├── .env.example
│       └── package.json
├── packages/
│   ├── ui/                      # Shared ShadcnUI components
│   ├── types/                   # Shared TypeScript types
│   ├── utils/                   # Shared utility functions
│   ├── eslint-config/           # Shared ESLint configs
│   └── tsconfig/                # Shared tsconfig bases
├── docker-compose.yml           # Postgres local dev
├── turbo.json
├── pnpm-workspace.yaml
├── package.json                 # Root scripts
├── .github/
│   └── workflows/
│       └── ci.yml
└── README.md
```

### Data / Schema Changes

Prisma schema in `apps/api/prisma/schema/`:

```prisma
model User {
  id        String   @id @default(cuid())
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Migration managed via `prisma migrate dev`. Seed script at `apps/api/prisma/seed.ts` (stub — no data seeded by default).

### API Changes

| Method | Path      | Description              |
|--------|-----------|--------------------------|
| GET    | /health   | Returns `{ status: "ok" }` |

### Dependencies

| Package | Location | Purpose |
|---|---|---|
| `turbo` | root | Monorepo task orchestration |
| `pnpm` | root | Package manager + workspaces |
| `@nestjs/*` | apps/api | Backend framework |
| `prisma`, `@prisma/client` | apps/api | ORM |
| `zod` | apps/api | Request validation |
| `supertest` | apps/api | HTTP e2e testing |
| `next`, `react`, `react-dom` | apps/web | Frontend framework |
| `tailwindcss` | apps/web | Utility-first CSS |
| `shadcn/ui` | apps/web + packages/ui | Component library |
| `typescript` | all | Type safety |
| `eslint` | all | Linting |
| `jest`, `ts-jest` | apps/api | Unit testing |

## Edge Cases & Error Handling

- If Postgres is not running, `apps/api` should fail fast at startup with a clear Prisma connection error (default Prisma behavior — no extra handling needed in the boilerplate)
- If a developer runs `pnpm dev` without copying `.env.example` to `.env`, each app should surface a clear missing-env error rather than a cryptic runtime crash (document this in README)
- Turborepo caching should be scoped correctly so changes in one app do not incorrectly invalidate the other app's cache

## Open Questions

- None — all decisions resolved

## Notes

- Use Turborepo's `pipeline` (or `tasks` in v2) to define `dev`, `build`, `lint`, `typecheck`, and `test` tasks with correct dependency ordering (`build` must run before `test`)
- ShadcnUI initialization in `apps/web` should use the `--skip-preflight-check` flag or equivalent to avoid conflicts in a monorepo context
- The GitHub Actions workflow should use PNPM caching (`actions/setup-node` + `pnpm/action-setup`) to keep CI fast
- Pin Node.js version in `.nvmrc` / `package.json#engines` at root for consistency
