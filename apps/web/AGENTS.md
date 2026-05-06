# apps/web — Agent Rules

## Form components

Always build forms using the shadcn pattern:

- **Layout**: wrap in `Card` / `CardHeader` / `CardContent` from `@/components/ui/card`
- **Fields**: use `Field` / `FieldGroup` / `FieldLabel` / `FieldDescription` from `@/components/ui/field`
- **Inputs**: use `Input` from `@/components/ui/input`
- **State & validation**: use `react-hook-form` (`useForm`, `Controller`) with a `zod` schema resolved via `@hookform/resolvers/zod`
- **Error messages**: render `FieldDescription` (or a `<p>`) below each field showing `fieldState.error?.message`
- **Submit button**: use `Button` from `@/components/ui/button`; set `disabled` while the form is submitting
- **No raw `<form>` with manual `useState` fields** — always delegate state to `react-hook-form`
