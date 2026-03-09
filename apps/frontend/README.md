# Frontend

## Role
Provide the single-page UI that replays scenarios and exposes backend observability.

## Responsibilities
- Render the scenario runner and visible system states.
- Keep API access, UI state, and presentation separated.
- Avoid embedding backend business rules in components.

## Structure
- `src/pages`: Page-level composition for the SPA.
- `src/components`: Reusable presentational UI pieces.
- `src/api`: Browser transport adapters.
- `src/state`: Local UI orchestration and async state hooks.
- `src/App.tsx`: Application shell.
- `src/main.tsx`: Browser entry point.

## Entry points
- `src/main.tsx`
- `src/App.tsx`
- `src/pages/ScenarioRunnerPage.tsx`

## Contracts
- Browser DTO types come from `@legacygift/shared`.
- Components receive already-mapped state and avoid transport concerns.

## Dependencies
- `react`
- `react-dom`
- `@legacygift/shared`

## Run and test
- `npm run dev --workspace @legacygift/frontend`
- `npm run typecheck --workspace @legacygift/frontend`
- `npm run test --workspace @legacygift/frontend`

## Notes
- File-size guardrail: re-evaluate around 250 lines and strongly extract before 400 lines.
