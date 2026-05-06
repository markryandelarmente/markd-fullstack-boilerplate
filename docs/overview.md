# Full-stack starter kit

## What it does

Monorepo boilerplate for full-stack TypeScript apps: a NestJS API with Prisma and Postgres, a Next.js web app, shared packages (types, utils, UI, ESLint, tsconfig), and CI on pull requests.

## Tech stack

- **Web:** Next.js (Pages Router), React, TypeScript, Tailwind CSS, Shadcn-style components
- **API:** NestJS, Prisma, Postgres, Zod validation (via `nestjs-zod`)
- **Tooling:** Turborepo, PNPM workspaces, GitHub Actions, Docker Compose (local DB)

## Apps

- [[apps/web/features/boilerplate]] — Next.js frontend #done
- [[apps/web/features/auth]] — Web auth flows and proof pages #in-progress
- [[apps/api/features/boilerplate]] — NestJS backend #done
- [[apps/api/features/auth]] — API auth sessions and role guards #in-progress

## Packages

- `packages/types` — shared TypeScript types
- `packages/utils` — shared utilities
- `packages/ui` — shared React components (+ server-safe export for the API)
- `packages/eslint-config` — shared ESLint flat configs
- `packages/tsconfig` — shared TypeScript bases

## Docs

- [[architecture]] — monorepo layout, data flow, and constraints
- See `docs/.templates/` for optional conventions notes.
