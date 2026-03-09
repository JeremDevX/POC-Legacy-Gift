# Services

## Role
Host backend workflows and reusable orchestration logic.

## Responsibilities
- Build response payloads for simple transport needs.
- Orchestrate multi-step workflows outside routers and controllers.

## Structure
- `health.service.ts`: Backend health payload builder.
- `simulation-read.service.ts`: Simulation DTO mapping for current state and chronological events.
- `simulation-runtime.service.ts`: Resettable simulation runtime that orchestrates API actions against the in-memory store.
- `simulation-scenarios.service.ts`: Deterministic scenario registry and seed builders.
- `strategy-comparison.service.ts`: Shared factual comparison counters for both strategies.
- `strategy-a-scheduling.service.ts`: Deterministic due-date and grace-window calculations for strategy A.
- `strategy-a.service.ts`: Strategy A gift creation, manual check-in recovery, and worker-driven escalation orchestration.
- `strategy-a-quorum.service.ts`: Trusted-contact response recording and quorum resolution workflow.
- `strategy-b.service.ts`: Strategy B gift creation and civil-status provider interpretation workflow.

## Entry points
- `health.service.ts`
- `simulation-runtime.service.ts`
- `strategy-a.service.ts`
- `strategy-a-quorum.service.ts`
- `strategy-b.service.ts`

## Contracts
- Service outputs should align with shared DTO types.
- Simulation read models expose only UI-relevant fields and keep event ordering deterministic by timestamp, gift id, then per-gift sequence.
- Strategy A services expect an in-memory `GiftStore` and keep worker, user, and trusted-contact decisions explicit in the event log.
- Strategy B services keep provider request, provider result, and final interpretation as separate events so external dependency latency stays observable.

## Dependencies
- `@legacygift/shared`
- `../domain`
- `../store`
