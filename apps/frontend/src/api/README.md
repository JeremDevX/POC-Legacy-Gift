# API

## Role
Wrap browser-side HTTP calls and DTO parsing.

## Responsibilities
- Perform fetch calls.
- Enforce frontend-visible transport error handling.
- Reuse shared DTO types.

## Structure
- `simulation.ts`: Simulation snapshot and mutation transport adapter.
- `simulation.test.ts`: Frontend-facing simulation contract and error normalization tests.

## Entry points
- `simulation.ts`

## Contracts
- DTO types come from `@legacygift/shared`.

## Dependencies
- `@legacygift/shared`
