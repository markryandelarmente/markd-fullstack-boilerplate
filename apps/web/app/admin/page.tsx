'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, type ReactElement } from 'react';

import { authClient } from '@/lib/auth-client';

/**
 * Admin-only proof page.
 *
 * - Unauthenticated -> redirect to /login
 * - Authenticated user (role !== 'admin') -> forbidden message
 * - Authenticated admin -> success content
 */
export default function AdminPage(): ReactElement {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isAdmin = role === 'admin';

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

  if (!isAdmin) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 p-8">
        <div
          data-testid="admin-forbidden"
          className="w-full max-w-md rounded-lg border border-red-200 bg-white p-8 shadow-sm"
        >
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-red-500">
            403 Forbidden
          </p>
          <h1 className="mb-4 text-2xl font-bold text-neutral-900">Admin only</h1>
          <p className="text-sm text-neutral-600">
            Your account (<span className="font-medium">{session.user.email}</span>) does not have
            admin privileges.
          </p>
          <Link href="/protected" className="mt-4 block text-sm text-neutral-500 underline">
            Back to protected page
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-neutral-50 p-8">
      <div
        data-testid="admin-success"
        className="w-full max-w-md rounded-lg border border-green-200 bg-white p-8 shadow-sm"
      >
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-green-600">
          Admin access granted
        </p>
        <h1 className="mb-4 text-2xl font-bold text-neutral-900">Admin page</h1>
        <p className="text-sm text-neutral-600">
          Signed in as <span className="font-medium">{session.user.email}</span> with role{' '}
          <span className="font-medium">{role}</span>.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/protected" className="text-sm text-neutral-500 underline">
            Protected page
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
