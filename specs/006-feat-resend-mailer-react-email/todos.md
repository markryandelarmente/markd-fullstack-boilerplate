<!-- rollback: git reset --hard 55b5480fc05c3749c4bf36479b02c06723a8984d -->

# Implementation Todos — Resend mailer with React Email (API)

**Spec:** 006-feat-resend-mailer-react-email  
**Generated:** 2026-05-07  
**Status:** complete  
**Complexity:** moderate  
**Phases:** 1

---

## ⚠️ Risk Areas

- `apps/api/test/e2e-app.ts` — Adding required env keys without extending `EnvDefaults` / `DEFAULT_ENV` / `REQUIRED_ENV_KEYS` will **break every existing e2e** bootstrap once `validateApiEnv` is stricter.
- `apps/api/tsconfig.json` + `jest.config.cjs` — Today only `*.ts` is included for compile/tests; React Email templates need **`*.tsx`**, **`jsx`**, and Jest/SWC handling for `.tsx` or tests will not run templates.
- `apps/api/src/config/api-config.service.ts` + `app.config.ts` — New mail fields must be exposed here so `MailerService` never reads `process.env` directly (per `apps/api/AGENTS.md`).
- `.github/workflows/ci.yml` — Missing `RESEND_API_KEY` / `MAIL_FROM_EMAIL` after schema change will **fail CI** on any command that loads app config (tests, build).

---

## 📋 Standards Applied

> From `apps/api/AGENTS.md` (no root `AGENTS.md` or `.cursor/rules` files found).

- [x] New runtime mail code lives under `apps/api/src/modules/<feature>` (e.g. `modules/mail/`).
- [x] Mailer and templates do **not** read `process.env`; use `ApiConfigService` / typed config from `env.validation` + `app.config`.
- [x] Controllers stay thin — this spec adds **no** mail controller; logic stays in `MailerService`.
- [x] E2e changes use `createE2eApp` defaults only — **do not** duplicate Nest bootstrap in individual spec files.

---

## Required mail env — validation rejects incomplete config

> Covers: AC1 — `RESEND_API_KEY` required at bootstrap; AC2 — `MAIL_FROM_EMAIL` required (partially; `MAIL_FROM_NAME` optional is exercised in Mailer tests).

- [x] [RED] Write failing unit test in `apps/api/src/config/env.validation.spec.ts`: `validateApiEnv` **throws** (Zod) when `RESEND_API_KEY` is missing/empty **or** `MAIL_FROM_EMAIL` is missing/empty, with all other required keys satisfied (mirror fields already required by `apiEnvSchema` today).
- [x] [GREEN] Extend `apiEnvSchema` in `apps/api/src/config/env.validation.ts` with `RESEND_API_KEY` and `MAIL_FROM_EMAIL` (min length 1) plus optional `MAIL_FROM_NAME` (e.g. `z.string().optional()` or empty-string-to-undefined). Extend `app.config.ts` return object and `ApiConfigService` with a `mail` (or `resend`) section exposing key, from email, optional from name, and a **computed `from` string** for Resend (`Name <email>` vs email-only).
- [x] [GREEN] Update `apps/api/test/e2e-app.ts`: extend `EnvDefaults` / `DEFAULT_ENV` / `REQUIRED_ENV_KEYS` with placeholder `RESEND_API_KEY` and `MAIL_FROM_EMAIL` (and optional `MAIL_FROM_NAME` if present in schema) so **all existing e2e** keep booting.
- [x] [GREEN] Update `.github/workflows/ci.yml` job `env:` with the same **non-empty placeholder** values for new required vars.
- [x] [GREEN] Update `apps/api/.env.example` with `RESEND_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME` and short comments.

---

## MailerService sends rendered HTML + text via mocked Resend

> Covers: AC3 — `MailerModule` + `MailerService` with recipients, subject, React element, HTML+text render, Resend send; AC4 — example React Email template under `modules/mail/`; AC5 — unit tests mock Resend and assert `to`, `from`, `subject`, `html`, and `text` (or SDK-equivalent payload).

- [x] [RED] Add `apps/api/src/modules/mail/mailer.service.spec.ts`: compile a `TestingModule` importing `MailerModule`, replace or mock `Resend` (or the send function) so the test calls `MailerService` **public** `send` (or agreed method) with the **example template** + fixed `to`/`subject`; assert the outbound payload includes **html**, **text**, **from** matching config, and **to** — test **fails** until implementation exists.
- [x] [GREEN] Add npm deps: `resend`, `react-email`, `@react-email/components`, `@react-email/render` (pin compatible versions). Adjust `apps/api/tsconfig.json` **include** (and `compilerOptions.jsx` if needed) so `src/**/*.tsx` typechecks and `nest build` compiles templates. Extend `jest.config.cjs` `moduleFileExtensions` / transform so `*.tsx` in `src/` is transformed.
- [x] [GREEN] Implement `apps/api/src/modules/mail/emails/` (or `templates/`) with **one** example `.tsx` React Email component used by the spec.
- [x] [GREEN] Implement `MailerService` (inject `ApiConfigService` + `Resend` or factory): build `from` from mail config; `render` HTML and plain text from the React node; call Resend `send`; errors propagate; use `Logger` for context on failure path if useful without swallowing.
- [x] [GREEN] Implement `MailerModule` (providers + exports), import `MailerModule` in `apps/api/src/app.module.ts` so the module is part of the real app graph (e2e/bootstrap stay consistent).

---

## Documentation — CI placeholders for forks

> Covers: AC6 — `.env.example` done above; README (or spec Notes) documents CI placeholder behavior.

- [x] [GREEN] Add a short subsection to **root** `README.md` (or `docs/apps/api/features/` note if you prefer not touching root README — **prefer root README** per AC wording) explaining that CI uses **non-secret placeholders** for `RESEND_API_KEY` and that real sends require a valid Resend key and verified `MAIL_FROM_EMAIL`.

---

## Acceptance Criteria Coverage

| Criterion | Covered by |
|-----------|------------|
| AC1 — `RESEND_API_KEY` required at bootstrap | Required mail env — RED/GREEN |
| AC2 — `MAIL_FROM_EMAIL` required; `MAIL_FROM_NAME` optional; `from` built consistently | Required mail env + MailerService spec (assert `from`) |
| AC3 — `MailerModule` / `MailerService`, React + HTML + text + Resend | MailerService sends — RED/GREEN |
| AC4 — Example React Email template under `apps/api` | MailerService sends — GREEN |
| AC5 — Unit tests mock Resend; assert to/from/subject/html/text | MailerService sends — RED/GREEN |
| AC6 — `.env.example` + README CI placeholder note | Required mail env (`.env.example`) + Documentation task |

---

## Completion Checklist

- [x] All todos above checked off
- [x] All acceptance criteria covered (see table above)
- [x] `pnpm lint` passes with zero errors
- [x] `pnpm build` passes
- [x] `pnpm test` passes
- [ ] Manual sanity: local `.env` with real Resend key + verified from-address can send once (optional; not automated in spec)
- [ ] Code review done (`/code-review`)
