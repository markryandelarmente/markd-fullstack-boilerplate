import type { ReactElement, ReactNode } from 'react';

/**
 * Minimal card shell using Tailwind utility classes. Consumers must include this
 * package in `content` in `tailwind.config` and list `@repo/ui` in `transpilePackages`.
 */
export function HelloCard({ children }: { children?: ReactNode }): ReactElement {
  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 text-neutral-900 shadow-sm">
      {children}
    </div>
  );
}
