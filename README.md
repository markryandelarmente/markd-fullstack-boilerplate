# Full-stack starter kit (monorepo)

Turborepo and PNPM workspaces with a **NestJS** API (`apps/api`), a **Next.js** frontend (`apps/web`), shared packages under `packages/`, and **Postgres** for Prisma via Docker Compose.

---

## Prerequisites and requirements

Before you run anything, make sure you have the following installed and available on your `PATH`.

| Requirement | Version / notes | Why it matters |
|---------------|-----------------|----------------|
| **Git** | Any recent version | Clone the repository. |
| **Node.js** | **20.x or newer** (LTS recommended) | Matches root `engines.node` and [`.nvmrc`](./.nvmrc) (`20`). Use [nvm](https://github.com/nvm-sh/nvm), [fnm](https://github.com/Schniz/fnm), or your OS installer. |
| **PNPM** | **9.x** (see root `packageManager`: `pnpm@9.15.4`) | Workspaces and lockfile are PNPM-specific. Enable via [Corepack](https://nodejs.org/api/corepack.html): `corepack enable` then `corepack prepare pnpm@9.15.4 --activate`, or install PNPM globally. |
| **Docker Engine** + **Docker Compose** | Recent stable (Compose V2: `docker compose …`) | Local Postgres runs in a container from the root `docker-compose.yml`. |

**Optional but useful**

- **curl** or a browser — smoke-test `GET /health` on the API.
- **A code editor** with TypeScript and ESLint support — matches repo tooling.

---

## How to run the project

Follow these steps **from the repository root** after cloning.

### 1. Clone and install dependencies

```bash
git clone <your-repo-url> full-stack-starter-kit
cd full-stack-starter-kit
pnpm install
```

`pnpm install` links all workspaces and runs lifecycle scripts (including **`prisma generate`** for `apps/api`).

### 2. Configure environment variables

Each app reads **its own** `.env` next to that app (not from the repo root).

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env
```

- **`apps/api/.env`** — **`DATABASE_URL`**, **`RESEND_API_KEY`**, and **`MAIL_FROM_EMAIL`** are required at API boot (see `apps/api/.env.example`). If `DATABASE_URL` is missing, the API fails when Prisma initializes; if mail env vars are missing, config validation fails on startup.
- **`apps/web/.env`** — Optional for the starter home page; use it for `NEXT_PUBLIC_*` variables (see `apps/web/.env.example`).

Edit `apps/api/.env` if your Postgres host, port, user, password, or database name differ from the defaults in `.env.example`.

### Auth configuration notes (Better Auth + cookies)

- `apps/web` must point `NEXT_PUBLIC_API_URL` to the API origin (default `http://localhost:4000`).
- `apps/api` must allow the web origin in `CORS_ORIGIN` and set `BETTER_AUTH_URL` to the API base URL.
- Browser auth calls are cross-origin and credentialed (`credentials: "include"`), so cookie/session behavior depends on matching these origins.
- Optional seed admin: set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `apps/api/.env` before running `pnpm --filter @repo/api db:seed`; if either is missing, the seed script exits without creating an admin.

### Transactional email (Resend)

- **`RESEND_API_KEY`** and **`MAIL_FROM_EMAIL`** must be non-empty so the API can load config. Use a real Resend API key and a **verified** sender (or Resend’s onboarding address) for actual sends.
- **CI:** `.github/workflows/ci.yml` exports placeholder values for `RESEND_API_KEY` and `MAIL_FROM_EMAIL` so forks and pull requests can run tests and builds without storing secrets. Mail unit tests mock Resend and do not send email over the network.

### 3. Start Postgres (Docker Compose)

```bash
docker compose up -d
```

Wait until the `postgres` service is healthy. By default this exposes Postgres on **localhost:55432** (user `postgres`, password `postgres`, database `starter`), matching `apps/api/.env.example`.

### 4. Apply database migrations (and optional seed)

With Postgres running and `apps/api/.env` present:

```bash
pnpm --filter @repo/api db:migrate
pnpm --filter @repo/api db:seed
```

`db:migrate` runs `prisma migrate dev` inside `apps/api`. For production-like environments, use `prisma migrate deploy` instead (as in CI).

### 5. Start the dev servers

From the **repo root**, start the API and web app together (Turborepo runs both; workspace packages are built first where needed):

```bash
pnpm dev
```

| App | URL | Stop |
|-----|-----|------|
| **API** (NestJS) | http://127.0.0.1:4000 | `Ctrl+C` in the terminal running `pnpm dev` |
| **Web** (Next.js) | http://127.0.0.1:3000 | same |

**Run a single app** (still from repo root):

```bash
pnpm --filter @repo/api dev
pnpm --filter @repo/web dev
```

### 6. Verify it is running

- **Web:** Open http://127.0.0.1:3000 — you should see the starter page (Tailwind + shared `@repo/ui` + Shadcn-style controls).
- **API:** `curl -s http://127.0.0.1:4000/health` should return JSON like `{"status":"ok"}`.

---

## Quality checks (from repo root)

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e     # Playwright-only flow (starts API + web via Playwright webServer)
pnpm test:watch   # API Jest watch + Playwright UI watch in parallel
pnpm build
```

API **e2e** tests expect a reachable Postgres at the URL in **`DATABASE_URL`** (see `apps/api/test/app.e2e-spec.ts`). Run Docker Compose before `pnpm test` if you rely on the default local URL.

---

## CI

[`.github/workflows/ci.yml`](./.github/workflows/ci.yml) runs on **pull requests** and pushes to `main`: install, Prisma generate, `prisma migrate deploy` against a **Postgres service container**, then `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm build`.

---

## Monorepo layout

- `apps/api` — NestJS, Prisma, health and sample routes
- `apps/web` — Next.js (App Router), Tailwind, shared UI consumption
- `packages/types`, `packages/utils`, `packages/ui`, `packages/eslint-config`, `packages/tsconfig` — shared libraries and tooling

For architecture and data flow, see [`docs/architecture.md`](./docs/architecture.md). For acceptance criteria and technical notes, see [`specs/001-feat-turborepo-monorepo-boilerplate/spec.md`](./specs/001-feat-turborepo-monorepo-boilerplate/spec.md).
