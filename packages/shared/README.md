# Shared

## Role
Provide stable TypeScript contracts shared by backend and frontend.

## Responsibilities
- Define DTO and domain-adjacent type contracts.
- Prevent transport and status duplication across workspaces.
- Stay type-only unless a runtime constant is strictly required.

## Structure
- `src/types/api.ts`: Shared HTTP DTO contracts.
- `src/types/domain.ts`: Shared status and event record types.
- `src/types/scenarios.ts`: Scenario identifier types.
- `src/index.ts`: Public type exports.

## Entry points
- `src/index.ts`

## Contracts
- Shared types are import-safe for both browser and Node code.
- No backend runtime dependency should leak into this package.

## Dependencies
- TypeScript only.

## Run and test
- `npm run build --workspace @legacygift/shared`
- `npm run typecheck --workspace @legacygift/shared`
