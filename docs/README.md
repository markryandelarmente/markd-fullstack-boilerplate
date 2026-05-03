# Project Docs

This folder is the project documentation vault (open with Obsidian or any markdown editor).

## Structure

```
docs/
  overview.md          ← project index
  architecture.md      ← system structure and decisions
  conventions.md       ← coding rules and naming patterns (AI reads this)

  apps/
    [app]/
      overview.md
      features/
        [feature].md   ← one file per feature domain

  packages/
    [package].md       ← one file per shared package

  .templates/          ← canonical templates used by AI commands
```

## Usage

Run `/markd:scan-project` to generate or refresh these docs from the codebase.
Run `/markd:write-spec` to start a new feature — it reads these docs automatically.
