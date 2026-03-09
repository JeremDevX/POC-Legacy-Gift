# Frontend

## Role
Provide the single-page UI that replays scenarios and exposes backend observability.

## Responsibilities
- Render the scenario runner and visible system states.
- Keep API access, UI state, and presentation separated.
- Avoid embedding backend business rules in components.
- Keep loading, empty, error, success, and disabled states explicit on the single page.

## Structure
- `src/pages`: Page-level composition for the SPA.
- `src/components`: Reusable presentational UI pieces.
- `src/api`: Browser transport adapters for health and simulation endpoints.
- `src/state`: Local UI orchestration and async state hooks for snapshot loading and mutations.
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
- `npm run build --workspace @legacygift/frontend`

## Notes
- File-size guardrail: re-evaluate around 250 lines and strongly extract before 400 lines.
- Responsive baseline validated for one-column mobile and two-column desktop layouts with visible focus states and non-color-only badges.
