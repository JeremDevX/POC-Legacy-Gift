# Phase 02 - Arborescence Projet

## Role
Define a clean, minimal, and maintainable project structure with clear responsibility boundaries.

## Context imported from Phase 01
Fill this before execution:
- Final setup folder tree: `apps/backend`, `apps/frontend`, `packages/shared` with runnable `src` baselines.
- Script entry points: root `dev/build/lint/typecheck/test/format`, workspace-level scripts mirrored in backend/frontend/shared package manifests.
- Storage strategy decision: `in-memory` by default, SQLite only as fallback if deterministic replay requires persistence.
- Technical constraints discovered: sandbox blocks local socket binding in tests unless endpoints are tested without opening listeners.

## Inputs required
- `01-cadrage-setup.md`
- Current repository structure

## Expected outputs
- Stable module boundaries for backend/frontend/shared.
- Folder-level README files for important boundaries.
- No catch-all folders with mixed concerns.

## Detailed action plan with DoD

### Action P2-A1 - Define backend module boundaries
What to do:
- Create explicit folders: `routes`, `controllers`, `services`, `domain`, `adapters`, `store`, `worker`.
- Write one-line responsibility for each folder in backend README.

Expected artifacts:
- `apps/backend/src/...` folders.
- `apps/backend/README.md`.

DoD:
- [ ] Boundaries separate transport/domain/infrastructure clearly.
- [ ] No mixed folder like `helpers` for unrelated logic.
- [ ] README structure matches real folders.

### Action P2-A2 - Define frontend module boundaries
What to do:
- Create explicit folders: `pages`, `components`, `api`, `state`.
- Keep single-page scope but isolate concerns.

Expected artifacts:
- `apps/frontend/src/...` folders.
- `apps/frontend/README.md`.

DoD:
- [ ] UI rendering is separable from API transport code.
- [ ] No business rule engine inside UI components.
- [ ] Folder names match actual responsibilities.

### Action P2-A3 - Define shared contract package boundaries
What to do:
- Add shared types for states, events, scenario IDs, and DTO contracts.
- Keep shared package type-only (no hidden behavior unless strictly required).

Expected artifacts:
- `packages/shared/src/types/...`.
- Shared package README.

DoD:
- [ ] Shared package prevents contract duplication.
- [ ] No backend runtime dependency leaked to frontend.
- [ ] Enums and literal types are explicit and stable.

### Action P2-A4 - Create folder-level README docs
What to do:
- Add README in each important folder with role/responsibilities/entry points/contracts/dependencies.
- Follow linear section order.

Expected artifacts:
- `README.md` files in key folders.

DoD:
- [ ] Every key folder has a purpose statement.
- [ ] Docs match actual file names.
- [ ] No placeholder or stale sections.

### Action P2-A5 - Validate file size and cohesion guardrails
What to do:
- Define extraction threshold reminders (`~250` re-evaluate, `~400` strongly extract).
- Place this rule in contributor note.

Expected artifacts:
- Architecture notes section.

DoD:
- [ ] Large-file policy is documented and visible.
- [ ] Planned files have one dominant responsibility.
- [ ] No anticipated accumulation point without mitigation.

### Action P2-A6 - Verify imports and path conventions
What to do:
- Set aliases or relative import policy consistently.
- Ensure backend and frontend compile with shared types.

Expected artifacts:
- TypeScript config alignment.

DoD:
- [ ] Imports are deterministic and readable.
- [ ] No circular dependency introduced by structure.
- [ ] Build succeeds with empty modules.

## Exit criteria for Phase 02
- [ ] Final tree is stable and readable.
- [ ] README files exist for critical boundaries.
- [ ] Global tracker updated for phase 02.

## Contexte à reporter vers le fichier suivant (Phase 03)
Copy these points into `03-domaine-etats.md` status section once known:
- Final location of domain types and state machine files.
- Shared type names decided for statuses and event logs.
- Any naming constraint from imports or package boundaries.
- Any folder/documentation mismatch found and fixed.

## Next file
Continue with `03-domaine-etats.md`.
