# Web boilerplate (Next.js)

## Role

Delivers a Pages Router home page that proves Tailwind, shared `@repo/ui` components, and imports from `@repo/types` and `@repo/utils`.

## User story

As a developer, I want a running Next.js app that consumes workspace packages, so that I can extend the UI without fixing monorepo wiring first.

## User flow (Web)

1. User opens `/` in the browser.
2. User sees a greeting, shared layout/card from `@repo/ui`, sample data from `@repo/types` and `@repo/utils`, and Shadcn-style buttons from the app’s `components/ui` setup.
3. Styles apply correctly because Tailwind `content` includes `packages/ui` and Next `transpilePackages` includes `@repo/ui`.

## Current capabilities

- [x] Pages Router (`pages/index.tsx`, `pages/_app.tsx`)
- [x] Tailwind + PostCSS with monorepo-friendly `content` paths
- [x] Shadcn-compatible `components.json`, `lib/utils`, and `components/ui/button`
- [x] Workspace imports: `@repo/types`, `@repo/utils`, `@repo/ui`

## Related specs

- 001-feat-turborepo-monorepo-boilerplate

#module #web-boilerplate #done
