# Full-stack starter kit (monorepo)

Turborepo + PNPM workspaces with NestJS (`apps/api`) and Next.js (`apps/web`).

## Dev servers & ports

| App    | Command (via workspace) | Default URL        |
|--------|-------------------------|--------------------|
| API    | `pnpm --filter @repo/api dev`    | http://127.0.0.1:4000 |
| Web    | `pnpm --filter @repo/web dev`    | http://127.0.0.1:3000 |

From the repo root, `pnpm dev` runs **both** apps concurrently (Turborepo).

## Quick start (overview)

1. `pnpm install`
2. `docker compose up -d` (Postgres for the API)
3. Copy `apps/api/.env.example` → `apps/api/.env` and `apps/web/.env.example` → `apps/web/.env` as needed
4. `pnpm dev`

Full setup (migrations, tests, CI) is completed in later spec phases; see `specs/001-feat-turborepo-monorepo-boilerplate/spec.md`.
