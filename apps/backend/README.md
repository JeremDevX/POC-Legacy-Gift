# Backend

## Role
Provide the Express runtime, route wiring, and simulation workflows for the POC.

## Responsibilities
- Expose HTTP endpoints for health checks and deterministic simulation flows.
- Keep transport, workflow, domain, and infrastructure concerns separated.
- Remain the authoritative execution layer for domain decisions.

## Structure
- `src/routes`: Express route registration and route grouping.
- `src/controllers`: HTTP request handling and response shaping.
- `src/services`: Workflow orchestration and reusable backend use-cases.
- `src/domain`: Backend-owned domain modules and state machine implementation.
- `src/adapters`: Infrastructure adapters such as mock civil-status providers.
- `src/validators`: HTTP payload validation for simulation endpoints.
- `src/store`: In-memory persistence modules and resettable repositories.
- `src/worker`: Background polling and escalation orchestration.
- `src/app.ts`: Express application composition.
- `src/server.ts`: Runtime entry point.
- `test`: Backend test suite.

## Entry points
- `src/server.ts`
- `src/app.ts`
- `src/routes/health.route.ts`
- `src/routes/simulation.route.ts`
- `src/worker/strategy-a-worker.ts`
- `src/services/strategy-a.service.ts`

## Contracts
- HTTP payload types come from `@legacygift/shared`.
- Domain transitions stay isolated from Express request/response code.
- Strategy A uses deterministic timestamps passed by the caller; there is no hidden scheduler clock in phase 04.
- Phase 06 exposes `reset`, `seed`, `tick`, `check-in`, `trusted-contact-response`, `provider-check`, `provider-mode`, `state`, and `events` under `/api/simulation`.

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
- API contract tests run against controllers in memory because the sandbox does not allow binding a local socket during automated checks.
