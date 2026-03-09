# State

## Role
Hold page-local orchestration and async state hooks.

## Responsibilities
- Coordinate API calls for UI consumption.
- Normalize loading, ready, and error states for pages.

## Structure
- `simulation-runner.ts`: Page-local orchestration for snapshot loading, actions, feedback, and derived timestamps.

## Entry points
- `simulation-runner.ts`

## Dependencies
- `../api`
