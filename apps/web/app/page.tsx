'use client';

import type { HealthPayload } from '@repo/types';
import { HelloCard } from '@repo/ui';
import { formatGreeting } from '@repo/utils';
import Link from 'next/link';
import type { ReactElement } from 'react';

import { Button } from '@/components/ui/button';

const healthSample: HealthPayload = { status: 'ok' };

export default function Home(): ReactElement {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-neutral-50 p-8">
      <HelloCard>
        <p className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
          Turborepo boilerplate
        </p>
        <h1 className="mt-1 text-3xl font-bold text-neutral-900">{formatGreeting('World')}</h1>
        <p className="mt-3 text-sm text-neutral-600">
          Shared type sample: <code className="rounded bg-neutral-100 px-1.5 py-0.5">HealthPayload</code>{' '}
          status is <span className="font-semibold">{healthSample.status}</span>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button">Shadcn button</Button>
          <Button type="button" variant="outline">
            Outline
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap gap-3 border-t border-neutral-100 pt-4 text-sm">
          <Link href="/login" className="text-neutral-600 underline hover:text-neutral-900">
            Sign in
          </Link>
          <Link href="/register" className="text-neutral-600 underline hover:text-neutral-900">
            Register
          </Link>
          <Link href="/protected" className="text-neutral-600 underline hover:text-neutral-900">
            Protected
          </Link>
          <Link href="/admin" className="text-neutral-600 underline hover:text-neutral-900">
            Admin
          </Link>
        </div>
      </HelloCard>
    </main>
  );
}
