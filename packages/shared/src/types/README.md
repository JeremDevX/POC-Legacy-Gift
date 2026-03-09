# Types

## Role
Group the shared type modules by concern boundary.

## Responsibilities
- Keep state, event, scenario, and DTO contracts explicit.
- Provide one stable naming source for cross-workspace types.

## Structure
- `api.ts`: Shared DTO contracts.
- `domain.ts`: Shared status and event contracts.
- `scenarios.ts`: Shared scenario identifiers.

## Entry points
- `api.ts`
- `domain.ts`
- `scenarios.ts`

## Dependencies
- No runtime dependencies.
