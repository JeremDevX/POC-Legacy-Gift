# Controllers

## Role
Translate HTTP requests into service calls and HTTP responses.

## Responsibilities
- Read request input.
- Return status codes and DTO-shaped responses.
- Stay thin and transport-focused.

## Structure
- `health.controller.ts`: Health endpoint controller.
- `http-error.ts`: Shared error wrapper and JSON error response mapper.
- `simulation.controller.ts`: Simulation endpoint controller set.

## Entry points
- `health.controller.ts`
- `simulation.controller.ts`

## Contracts
- Response DTOs come from `@legacygift/shared` through service outputs.
- Errors use one stable shape with machine-usable codes for validation, not-found, and invalid-action cases.

## Dependencies
- `express`
- `../services`
