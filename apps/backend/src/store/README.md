# Store

## Role
Provide resettable in-memory persistence modules for the POC.

## Responsibilities
- Hold deterministic replay state.
- Expose focused repository-like access for backend workflows.

## Structure
- `gift-store.ts`: Resettable in-memory gift/event-log repository used by strategy workflows.

## Entry points
- `gift-store.ts`

## Dependencies
- `../domain`

## Run and test
- `npm run test --workspace @legacygift/backend -- strategy-a`

## Notes
- Store reads and writes clone data to keep tests deterministic and avoid accidental cross-test mutation.
