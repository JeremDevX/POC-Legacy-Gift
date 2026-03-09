# Backend

## Role
Provide the Express runtime, route wiring, and simulation workflows for the POC.

## Responsibilities
- Expose HTTP endpoints for health checks and later simulation flows.
- Keep transport, workflow, domain, and infrastructure concerns separated.
- Remain the authoritative execution layer for domain decisions.

## Structure
- `src/routes`: Express route registration and route grouping.
- `src/controllers`: HTTP request handling and response shaping.
- `src/services`: Workflow orchestration and reusable backend use-cases.
- `src/domain`: Backend-owned domain modules and state machine implementation.
- `src/adapters`: Infrastructure adapters such as mock civil-status providers.
- `src/store`: In-memory persistence modules and resettable repositories.
- `src/worker`: Background polling and escalation orchestration.
- `src/app.ts`: Express application composition.
- `src/server.ts`: Runtime entry point.
- `test`: Backend test suite.

## Entry points
- `src/server.ts`
- `src/app.ts`
- `src/routes/health.route.ts`
- `src/worker/strategy-a-worker.ts`
- `src/services/strategy-a.service.ts`

## Contracts
- HTTP payload types come from `@legacygift/shared`.
- Domain transitions stay isolated from Express request/response code.
- Strategy A uses deterministic timestamps passed by the caller; there is no hidden scheduler clock in phase 04.

## Dependencies
- `express`
- `cors`
- `@legacygift/shared`

## Run and test
- `npm run dev --workspace @legacygift/backend`
- `npm run typecheck --workspace @legacygift/backend`
- `npm run test --workspace @legacygift/backend`

## Notes
- File-size guardrail: re-evaluate around 250 lines and strongly extract before 400 lines.
- Strategy A phase 04 is implemented behind services and a manual worker tick; HTTP simulation endpoints remain phase 06 work.
