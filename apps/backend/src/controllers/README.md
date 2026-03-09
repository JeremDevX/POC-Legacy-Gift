# Controllers

## Role
Translate HTTP requests into service calls and HTTP responses.

## Responsibilities
- Read request input.
- Return status codes and DTO-shaped responses.
- Stay thin and transport-focused.

## Structure
- `health.controller.ts`: Health endpoint controller.

## Entry points
- `health.controller.ts`

## Contracts
- Response DTOs come from `@legacygift/shared` through service outputs.

## Dependencies
- `express`
- `../services`
