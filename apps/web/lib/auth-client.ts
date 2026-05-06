/**
 * Better Auth browser client.
 *
 * All requests are sent to the API origin (`NEXT_PUBLIC_API_URL`) with
 * `credentials: 'include'` so HTTP-only session cookies are forwarded
 * across the cross-origin boundary (localhost:3000 → localhost:4000).
 *
 * Better Auth mounts at `/api/auth/*` on the API — the baseURL here is
 * the API **root**, not the auth sub-path.
 */
import { createAuthClient } from 'better-auth/react';

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000',
});
