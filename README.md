# Full-stack starter kit (monorepo)

Turborepo and PNPM workspaces with a **NestJS** API (`apps/api`), a **Next.js** frontend (`apps/web`), shared packages under `packages/`, and **Postgres** for Prisma via Docker Compose.

## Prerequisites

- **Node.js** 20+ (see [`.nvmrc`](./.nvmrc); `engines` is set in root `package.json`)
- **PNPM** 9+ (see root `packageManager`; use [Corepack](https://nodejs.org/api/corepack.html) or install PNPM globally)
- **Docker** (Docker Compose) for local Postgres

## Clone and install

```bash
git clone <your-fork-or-repo-url> full-stack-starter-kit
cd full-stack-starter-kit
pnpm install
```

`pnpm install` runs workspace lifecycle scripts (including `prisma generate` for `apps/api`).

## Environment variables

Each app loads its own `.env` from its directory (not from the repo root).

1. Copy the examples:

   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

2. Adjust values if your Postgres host, port, or credentials differ.

**Without a proper `apps/api/.env`:** `DATABASE_URL` is missing → `PrismaService` throws when the API boots (`DATABASE_URL must be set`). **Without `apps/web/.env`:** the web app may still run; optional `NEXT_PUBLIC_*` keys are documented in `apps/web/.env.example`.

## Database (Docker Compose)

From the repo root:

```bash
docker compose up -d
```

This starts Postgres on **localhost:55432** (mapped from container port 5432) with user `postgres`, password `postgres`, database `starter` — matching `apps/api/.env.example`.

## Prisma migrations and seed

With Postgres running and `apps/api/.env` in place:

```bash
pnpm --filter @repo/api db:migrate
pnpm --filter @repo/api db:seed
```

(`db:migrate` runs `prisma migrate dev` in `apps/api`; use `prisma migrate deploy` in CI or production.)

## Dev servers

| App | Default URL | Package |
|-----|-------------|---------|
| API | http://127.0.0.1:4000 | `@repo/api` |
| Web | http://127.0.0.1:3000 | `@repo/web` |

From the **repo root**, start both (Turborepo runs each package’s `dev` script; dependency packages are built first):

```bash
pnpm dev
```

To run one app:

```bash
pnpm --filter @repo/api dev
pnpm --filter @repo/web dev
```

## Quality checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

API tests include Jest unit tests and Supertest e2e tests; e2e expects `DATABASE_URL` to point at a reachable Postgres (see `apps/api/test/app.e2e-spec.ts`).

## CI

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs on **pull requests** and pushes to `main`: install, Prisma generate, `prisma migrate deploy` against a **Postgres service container**, then `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

## Monorepo layout

- `apps/api` — NestJS, Prisma, health and demo routes
- `apps/web` — Next.js (Pages Router), Tailwind, shared UI consumption
- `packages/types`, `packages/utils`, `packages/ui`, `packages/eslint-config`, `packages/tsconfig` — shared libraries and tooling

See [`specs/001-feat-turborepo-monorepo-boilerplate/spec.md`](./specs/001-feat-turborepo-monorepo-boilerplate/spec.md) for acceptance criteria and technical notes.
