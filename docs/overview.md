# Full-stack starter kit

## What it does

Monorepo boilerplate for full-stack TypeScript apps: a NestJS API with Prisma and Postgres, a Next.js web app, shared packages (types, utils, UI, ESLint, tsconfig), and CI on pull requests.

## Tech stack

- **Web:** Next.js (App Router), React, TypeScript, Tailwind CSS, Shadcn-style components
- **API:** NestJS, Prisma, Postgres, Redis (HTTP rate limits), Zod validation (via `nestjs-zod`)
- **Tooling:** Turborepo, PNPM workspaces, GitHub Actions, Docker Compose (local DB)

## Apps

- [[apps/web/features/boilerplate]] — Next.js frontend #done
- [[apps/web/features/auth]] — Web auth flows and proof pages #done
- [[apps/api/features/boilerplate]] — NestJS backend #done
- [[apps/api/features/auth]] — API auth sessions and role guards #done
- [[apps/api/features/mail]] — Resend + React Email transactional mail #done

## Packages

- `packages/types` — shared TypeScript types
- `packages/utils` — shared utilities
- `packages/ui` — shared React components (+ server-safe export for the API)
- `packages/eslint-config` — shared ESLint flat configs
- `packages/tsconfig` — shared TypeScript bases

## Docs

- [[architecture]] — monorepo layout, data flow, and constraints
- See `docs/.templates/` for optional conventions notes.
