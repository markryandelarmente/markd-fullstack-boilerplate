# Prisma Domain Schema Structure

**Type:** feature  
**Status:** done  
**Created:** 2026-05-06  
**Branch:** feature/prisma-domain-schema-structure

---

## Overview
This feature restructures Prisma schema definitions into domain-specific files while preserving the exact same database shape and runtime behavior. The goal is to improve maintainability and domain ownership by organizing schema definitions into clear, general domain boundaries. This change must be a non-functional refactor with no auth/session regressions and no migration drift.

## Goals
- Split Prisma schema into domain-specific files using native Prisma multi-file schema support.
- Preserve existing table/model/field/index/constraint behavior exactly as-is.
- Establish clear ownership boundaries for current and future domains.
- Keep developer workflows (`generate`, `migrate`, `seed`, tests) working with the new structure.

## Acceptance Criteria
- [ ] Prisma schema is reorganized into domain-specific files under a flat `apps/api/prisma/schema/` structure.
- [ ] Native Prisma multi-file schema (`prismaSchemaFolder`) is used; no custom schema-concatenation script is introduced.
- [ ] Required files exist with this ownership: `core.prisma` (generator + datasource), `users.prisma` (User), `auth.prisma` (Session/Account/Verification).
- [ ] No model/table/field/index/constraint changes are introduced compared with the pre-refactor schema.
- [ ] Auth/session behavior remains unchanged, including Better Auth-backed data interactions.
- [ ] No new migration file is created for this refactor.
- [ ] Verification demonstrates zero DB drift using Prisma diff/status checks.
- [ ] Existing API test and Prisma workflows continue to pass with the new structure.

## Scope

### In Scope
- Reorganizing Prisma schema definitions into domain-based files.
- Updating Prisma/project configuration required to enable native multi-file schema support.
- Ensuring current models are placed into agreed domains (`auth`, `users`, `core`).
- Updating related scripts/commands/config references that assume a single `schema.prisma` file.
- Running and documenting verification to prove no schema drift and no behavior changes.

### Out of Scope
- Adding or modifying models, fields, relations, indexes, or constraints.
- Creating new product/domain models (including placeholder domains like `files`).
- Changing auth flows, authorization rules, or API contracts.
- Introducing custom code-generation/build tooling for Prisma schema assembly.

## Technical Design

### Affected Areas
- `apps/api/prisma/` (schema layout and Prisma schema entry configuration)
- `apps/api/prisma/schema/` (new domain schema files)
- `apps/api/package.json` (Prisma command/config updates if needed)
- Any API tooling/scripts/tests that reference schema path assumptions

### Data / Schema Changes
No data-model changes. This is a structural schema-file refactor only. All generated SQL semantics must remain equivalent.

### API Changes
None.

### Dependencies
- Prisma native support for multi-file schema (`prismaSchemaFolder`)
- Existing Better Auth + Prisma adapter integration
- Current API test suite and Prisma CLI workflows for validation

## Edge Cases & Error Handling
- If Prisma CLI commands fail due to schema path/config changes, update command/config references to the new schema folder setup.
- If generated client output changes unexpectedly, treat as a regression and align schema organization without semantic changes.
- If drift checks detect SQL differences, stop rollout and resolve by restoring semantic parity (not by accepting new migration output).
- Ensure auth/session queries continue to function identically after model file relocation.

## Open Questions
- None at this time.

## Notes
Implementation should favor readability and long-term domain ownership: keep file names broad (`auth`, `users`) and avoid over-fragmenting current models. This work is intended as foundational infrastructure for adding future domains (e.g., files) in follow-up specs, not in this change.
