# Validators

## Role
Validate HTTP payloads before controllers invoke backend workflows.

## Responsibilities
- Parse and validate request bodies.
- Reject malformed payloads and unknown fields explicitly.
- Keep transport-only validation outside controllers and services.

## Structure
- `simulation.validator.ts`: Request parsers for simulation endpoints.

## Entry points
- `simulation.validator.ts`

## Contracts
- Validators return typed payloads or throw `HttpError`.

## Dependencies
- `@legacygift/shared`
- `../controllers/http-error`
