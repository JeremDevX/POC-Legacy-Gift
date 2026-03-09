# LegacyGift POC

## Role
Provide a local runnable proof of concept that compares two gift triggering strategies for the MVP decision.

## Responsibilities
- Demonstrate strategy A: check-in + worker + escalation + quorum.
- Demonstrate strategy B: civil status external signal simulation.
- Keep architecture minimal, explicit, and reviewable.

## Structure
- `apps/backend`: Express API and simulation runtime.
- `apps/frontend`: React single-page scenario runner.
- `packages/shared`: shared TypeScript contracts.
- `implementation-plan`: execution phases and progress tracker.

## Entry points
- Main progress tracker: `implementation-plan/00-global-tracker.md`.
- Phase in progress: `implementation-plan/05-strategie-b-etat-civil.md`.

## Scope

### In scope
- React frontend + Express backend in TypeScript.
- Two trigger strategies in one local POC.
- Deterministic simulation and replayable scenarios.
- Observable statuses, event logs, decision sources, and blockers.

### Out of scope
- Authentication and authorization flows.
- Payments.
- Real email, SMS, or third-party API integration.
- Media upload.
- Websocket realtime channel.
- Legal proof or regulatory claims.

## Architecture decisions
- Storage defaults to in-memory for the full POC baseline.
- SQLite remains an optional fallback only if deterministic replay becomes impossible without persistence.
- No external integration is implemented in phase 01.

## Contributor notes
- Import shared contracts from `@legacygift/shared` to avoid duplicating DTOs or status names across workspaces.
- Re-evaluate any file when it approaches 250 lines and strongly extract before 400 lines unless the file remains clearly declarative and local.

## Run and test
1. `npm install`
2. `npm run dev`
3. `npm run format:check`
4. `npm run lint`
5. `npm run typecheck`
6. `npm run test`

## Notes
Phase 04 establishes the deterministic strategy A worker flow, grace-window escalation, and trusted-contact quorum consumed by later API and UI work.
