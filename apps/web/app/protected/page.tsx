'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactElement } from 'react';

import { authClient } from '@/lib/auth-client';

/**
 * Protected proof page.
 *
 * Unauthenticated users are redirected to /login.
 * Authenticated users (any role) see their session details.
 */
export default function ProtectedPage(): ReactElement {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.push('/login');
    }
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50">
        <p className="text-sm text-neutral-500">Loading...</p>
      </main>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-neutral-50">
        <p className="text-sm text-neutral-500">Redirecting to login...</p>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 p-8">
      <div
        data-testid="protected-success"
        className="w-full max-w-md rounded-lg border border-green-200 bg-white p-8 shadow-sm"
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-green-600">
          Authenticated
        </p>
        <h1 className="mb-4 text-2xl font-bold text-neutral-900">Protected page</h1>
        <p className="text-sm text-neutral-600">
          Signed in as <span className="font-medium">{session.user.email}</span>
        </p>
        <p className="mt-1 text-sm text-neutral-600">
          Role: <span className="font-medium">{(session.user as { role?: string }).role ?? 'user'}</span>
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/admin" className="text-sm text-neutral-500 underline">
            Admin page
          </Link>
          <button
            type="button"
            onClick={() => void authClient.signOut().then(() => router.push('/login'))}
            className="text-sm text-red-500 underline"
          >
            Sign out
          </button>
        </div>
      </div>
    </main>
  );
}
