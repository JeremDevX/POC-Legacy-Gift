# API

## Role
Wrap browser-side HTTP calls and DTO parsing.

## Responsibilities
- Perform fetch calls.
- Enforce frontend-visible transport error handling.
- Reuse shared DTO types.

## Structure
- `health.ts`: Backend health request.
- `health.test.ts`: Contract-focused API tests.

## Entry points
- `health.ts`

## Contracts
- DTO types come from `@legacygift/shared`.

## Dependencies
- `@legacygift/shared`
