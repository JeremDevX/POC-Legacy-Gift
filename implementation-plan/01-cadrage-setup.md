# Phase 01 - Cadrage et Setup

## Role
Lock scope, choose the minimal technical setup, and prepare a runnable foundation without adding business complexity.

## Inputs required
- `poc.md`
- `00-global-tracker.md`

## Expected outputs
- Workspace initialized for backend/frontend/shared TypeScript.
- Minimal scripts for build, test, lint, dev.
- Initial constraints and assumptions documented.

## Detailed action plan with DoD

### Action P1-A1 - Lock implementation mode and scope boundaries
What to do:
- Confirm this is a `Feature` task (new POC implementation).
- List explicit in-scope and out-of-scope items from `poc.md`.
- Freeze scope in a dedicated section in root README draft.

Expected artifacts:
- Scope section in documentation.
- In-scope/out-of-scope checklist.

DoD:
- [x] Scope list includes all mandatory POC requirements.
- [x] Out-of-scope list explicitly includes auth, payment, real email/SMS/API, upload, websocket.
- [x] No contradiction between scope and `poc.md`.

### Action P1-A2 - Select minimal storage strategy
What to do:
- Choose `in-memory` as default.
- Define migration path to SQLite only if deterministic replay requires persistence.
- Document this decision in decision log.

Expected artifacts:
- `Architecture decisions` section in docs.
- Optional fallback note for SQLite.

DoD:
- [x] Storage choice is justified against KISS and YAGNI.
- [x] No infra-heavy dependency introduced.
- [x] Reset behavior is considered in storage choice.

### Action P1-A3 - Bootstrap project skeleton
What to do:
- Create folders: `apps/backend`, `apps/frontend`, `packages/shared`.
- Initialize package manifests and TypeScript configs.
- Configure minimal shared lint/test setup.

Expected artifacts:
- Root `package.json`.
- `tsconfig` files for each package.
- Directory tree committed.

DoD:
- [x] `npm install` (or equivalent repo-native) completes.
- [x] TypeScript compiles empty baseline app.
- [x] No dead scaffold files.

### Action P1-A4 - Add repo-native scripts
What to do:
- Define root scripts: `dev`, `build`, `lint`, `test`.
- Define package-level scripts for backend and frontend.
- Ensure scripts are composable for CI later.

Expected artifacts:
- Script blocks in package manifests.

DoD:
- [x] Every script has one clear purpose.
- [x] Root scripts call package scripts predictably.
- [x] No duplicate script names with inconsistent behavior.

### Action P1-A5 - Setup backend and frontend minimal runtime
What to do:
- Backend: install Express + TS runtime tooling.
- Frontend: create minimal React app shell.
- Verify both can run in dev mode simultaneously.

Expected artifacts:
- Hello endpoint on backend.
- Hello page on frontend.

DoD:
- [x] Backend dev server starts.
- [x] Frontend dev server starts.
- [x] Frontend can reach backend health endpoint.

### Action P1-A6 - Baseline checks (before feature logic)
What to do:
- Run formatter/linter/type/test baseline commands.
- Capture baseline status in tracker.

Expected artifacts:
- Baseline result entry in `00-global-tracker.md` execution journal.

DoD:
- [x] Commands and outcomes are recorded exactly.
- [x] Pre-existing failures (if any) are explicitly marked.
- [x] No false green claim.

### Action P1-A7 - Create execution-ready TODO markers
What to do:
- Add TODO placeholders in backend/frontend for upcoming phases.
- Include clear tags: `PHASE-03`, `PHASE-04`, etc.

Expected artifacts:
- Structured TODO anchors in codebase.

DoD:
- [x] TODOs are actionable and phase-linked.
- [x] No vague placeholder like "do later".
- [x] TODOs do not alter runtime behavior.

## Exit criteria for Phase 01
- [x] Baseline setup runs locally.
- [x] Scope is locked.
- [x] Global tracker updated for phase 01.

## Contexte à reporter vers le fichier suivant (Phase 02)
Copy these points into `02-arborescence-projet.md` status section once known:
- Final folder structure actually created.
- Naming conventions chosen for domain/services/adapters.
- Script names and command entrypoints.
- Any setup constraint (tool versions, unresolved warnings).
- Storage decision (in-memory or SQLite fallback) and rationale.

## Next file
Continue with `02-arborescence-projet.md`.
