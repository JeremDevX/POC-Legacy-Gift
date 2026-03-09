# Services

## Role
Host backend workflows and reusable orchestration logic.

## Responsibilities
- Build response payloads for simple transport needs.
- Orchestrate multi-step workflows outside routers and controllers.

## Structure
- `health.service.ts`: Backend health payload builder.
- `strategy-a-scheduling.service.ts`: Deterministic due-date and grace-window calculations for strategy A.
- `strategy-a.service.ts`: Strategy A gift creation, manual check-in recovery, and worker-driven escalation orchestration.
- `strategy-a-quorum.service.ts`: Trusted-contact response recording and quorum resolution workflow.

## Entry points
- `health.service.ts`
- `strategy-a.service.ts`
- `strategy-a-quorum.service.ts`

## Contracts
- Service outputs should align with shared DTO types.
- Strategy A services expect an in-memory `GiftStore` and keep worker, user, and trusted-contact decisions explicit in the event log.

## Dependencies
- `@legacygift/shared`
- `../domain`
- `../store`
