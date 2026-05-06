# Auth (Web)

## Role

Provides browser auth flows (register/login) and proof pages (`/protected`, `/admin`) using cookie sessions managed by the API, without requiring a web Playwright suite in this iteration.

## User story

As a web user, I want to register and log in, then access protected pages based on my session and role, so that the app can gate sensitive screens correctly.

## User flow (Web)

1. User opens `/register` and submits email/password via the Better Auth client to the API.
2. User opens `/login` and signs in; browser receives/uses the API session cookie.
3. User opens `/protected`; unauthenticated users are blocked/redirected while authenticated users can view the page.
4. User opens `/admin`; non-admin users are forbidden while admin users can view admin-only content.

## Depends on

- [[apps/api/features/auth]] — API owns Better Auth routes, sessions, and authorization checks.

## Current capabilities

- [x] App Router routes for register, login, protected, and admin screens
- [x] Better Auth web client configured with `NEXT_PUBLIC_API_URL`
- [x] Register page with shadcn + react-hook-form + zod validation
- [x] Login page with shadcn + react-hook-form + zod validation
- [x] Protected page enforcing authenticated access behavior
- [x] Admin page demonstrating role-based access behavior

## Related specs

- 002-feat-better-auth-authz

#module #web-auth #done
