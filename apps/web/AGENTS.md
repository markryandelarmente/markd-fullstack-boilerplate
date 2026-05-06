# apps/web — Agent Rules

## Routing

- Use the Next.js App Router under `apps/web/app`.
- Add route UI with `page.tsx` files and shared route chrome with `layout.tsx`.
- Import global CSS only from `app/layout.tsx`.
- Do not add new `pages/` routes or a custom `pages/_app.tsx`.
- Use `next/navigation` for client navigation hooks; do not use `next/router`.
- Add `'use client'` only to files that need browser-only hooks, event handlers, or client libraries.

## UI components

- Always use shadcn/ui components from `@/components/ui/*` for app UI before reaching for raw HTML elements or custom primitives.
- If a needed shadcn component is not present in `apps/web/components/ui`, add it using the shadcn CLI and keep the generated component aligned with the existing `components.json` aliases and style.
- Compose screens from existing shadcn primitives (`Button`, `Card`, `Input`, `Field`, etc.) and Tailwind utilities; only create custom UI components when shadcn does not provide the needed primitive or composition.
- Keep new shadcn component files in `apps/web/components/ui` and import them via the `@/components/ui/...` alias.

## Form components

Always build forms using the shadcn pattern:

- **Layout**: wrap in `Card` / `CardHeader` / `CardContent` from `@/components/ui/card`
- **Fields**: use `Field` / `FieldGroup` / `FieldLabel` / `FieldDescription` from `@/components/ui/field`
- **Inputs**: use `Input` from `@/components/ui/input`
- **State & validation**: use `react-hook-form` (`useForm`, `Controller`) with a `zod` schema resolved via `@hookform/resolvers/zod`
- **Error messages**: render `FieldDescription` (or a `<p>`) below each field showing `fieldState.error?.message`
- **Submit button**: use `Button` from `@/components/ui/button`; set `disabled` while the form is submitting
- **No raw `<form>` with manual `useState` fields** — always delegate state to `react-hook-form`
