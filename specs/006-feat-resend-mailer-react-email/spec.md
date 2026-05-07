# Resend mailer with React Email (API)

**Type:** feature  
**Status:** done  
**Created:** 2026-05-07  
**Branch:** feature/resend-mailer-react-email

---

## Overview

Add a NestJS **mailer** in `apps/api` that sends transactional email through **Resend**, with **all templates implemented as React Email components** rendered to **HTML and plain text**. V1 is **infrastructure and one example template** only: no new HTTP routes, no Better Auth integration, and **automated verification via unit tests** with a **mocked** Resend client so CI stays deterministic.

## Goals

- Centralize outbound email behind a small, injectable **mailer service** aligned with existing Nest config and env validation.
- Establish a **react-email** template pipeline (components under the API app) that always produces **both HTML and text** bodies for Resend.
- Keep **fork-friendly CI**: required env shape at boot, with **placeholder secrets in CI** and **no network** from mail tests.

## Acceptance Criteria

- [x] `RESEND_API_KEY` is **required** at application bootstrap (validated with existing Zod/env pattern); missing or empty value prevents the API from starting.
- [x] `MAIL_FROM_EMAIL` is **required**; `MAIL_FROM_NAME` is **optional**; the mailer builds the Resend `from` string consistently (documented in `.env.example`).
- [x] A dedicated Nest module (e.g. `MailerModule`) registers a **`MailerService`** (or equivalent) that accepts at least **recipient(s), subject, and a React Email element**, renders **HTML + plain text**, and calls Resend’s send API.
- [x] At least **one example** React Email template lives under `apps/api` (e.g. under `src/modules/mail/` or agreed subfolder); it is used only from **tests** or internal wiring, not from a public route.
- [x] **Unit tests** mock the Resend client (or HTTP layer) and assert that a send is invoked with expected **to**, **from**, **subject**, **html**, and **text** (or equivalent fields supported by the SDK).
- [x] `.env.example` documents Resend and from-address variables; README or internal notes mention **CI placeholder** for `RESEND_API_KEY` so pipelines boot without storing a real production key unless the operator opts in.

## Scope

### In Scope

- Resend Node SDK dependency and a thin adapter inside `MailerService`.
- `react-email` / `@react-email/components` / `@react-email/render` (or current recommended packages) for template authoring and dual rendering.
- Env validation and config access consistent with `apps/api` patterns (`env.validation`, config service).
- Example template + unit test coverage as above.

### Out of Scope

- **HTTP endpoints** to trigger test sends (including admin or env-gated routes).
- **Supertest e2e** that call Resend over the network.
- **Better Auth** verification, password reset, or magic-link email hooks.
- **Shared monorepo package** for templates (templates stay in `apps/api` per decision).
- Attachments, bulk sending, queues, webhooks, or deliverability analytics.

## Technical Design

### Affected Areas

- `apps/api/package.json` — dependencies: `resend`, `react-email`, `@react-email/components`, `@react-email/render` (adjust to match current stable versions during implementation).
- `apps/api/src/config/env.validation.ts` and related config — new env keys.
- `apps/api/.env.example` — document `RESEND_API_KEY`, `MAIL_FROM_EMAIL`, `MAIL_FROM_NAME`.
- New module under `apps/api/src/modules/mail/` (name may be `mail` or `mailer`): module, service, and `emails/` (or `templates/`) for `.tsx` React Email components.
- CI workflow(s) under `.github/workflows/` — ensure `RESEND_API_KEY` (and other new required vars) are set to **non-empty placeholders** for jobs that boot the API, unless the repo already centralizes test env elsewhere.

### Data / Schema Changes

None.

### API Changes

None (no new REST routes). Internal Nest provider API only.

### Dependencies

- [Resend](https://resend.com) account and API key for **local/staging sends** when developers exercise the service manually (e.g. temporary test script or REPL — not part of this spec’s deliverables).
- Verified sender domain (or Resend-approved from address) matching `MAIL_FROM_EMAIL` for successful real sends.

## Edge Cases & Error Handling

- **Resend API errors** (unverified domain, invalid key, rate limits): allow errors to **propagate** from `MailerService` so callers can handle or fail jobs; use Nest `Logger` for context where appropriate without swallowing errors in v1.
- **From string**: when `MAIL_FROM_NAME` is absent, use email-only `from` form accepted by Resend.
- **Boot with placeholder key in CI**: application starts; any accidental real send in non-test code would fail at Resend — mitigated by **not** exposing HTTP triggers and **mocking** in unit tests.

## Open Questions

- None (all decisions captured in interview).

## Notes

- **Interview decisions:** templates and module live in **`apps/api` only**; v1 is **infrastructure + one example template**; **`RESEND_API_KEY` always required** at boot; **CI uses placeholders + mocked Resend** in unit tests, **no mail e2e**; **no HTTP route** for test sends; **split** `MAIL_FROM_EMAIL` + optional `MAIL_FROM_NAME`; outbound messages include **HTML and plain text** from the same React tree.
- After implementation, run **`/create-todos`** to plan phases and generate todos.
- Optional follow-ups (not this spec): Better Auth email plugins, admin test route behind env, shared `packages/email` if the web app later needs the same templates.
