# Mail (API)

## Role

Provides a NestJS **mailer** backed by **Resend**, with templates authored as **React Email** components rendered to HTML and plain text.

## User Story

As a backend developer, I want a single injectable mail service and typed env for Resend, so that future features can send transactional email without ad hoc HTTP calls or scattered configuration.

## User Flow (API)

1. Code injects `MailerService` and calls `sendMail({ to, subject, template })` with a React Email element.
2. The service renders **HTML** and **plain text** from that element and calls Resend’s send API with the configured **From** address (`MAIL_FROM_NAME` + `MAIL_FROM_EMAIL` when a display name is set).
3. Resend errors propagate to the caller; successful sends complete when Resend accepts the payload (no HTTP route exposes mail in v1).

## Endpoints

None (internal service only).

## Current capabilities

- [x] `RESEND_API_KEY`, `MAIL_FROM_EMAIL`, and optional `MAIL_FROM_NAME` validated at API bootstrap via Zod
- [x] `MailerModule` / `MailerService` with Resend client and dual HTML + text rendering
- [x] Example React Email template under `apps/api/src/modules/mail/emails/`
- [x] Unit tests mock Resend; CI uses non-empty placeholder mail env vars

## Notes

- `MailTemplateRenderer` wraps `@react-email/render` so `MailerService` unit tests can mock HTML/text output without Jest needing `NODE_OPTIONS=--experimental-vm-modules` (the render package uses dynamic `import()`, which Jest’s default runtime mishandles).

## Related specs

- 006-feat-resend-mailer-react-email

#module #api-mail #done
