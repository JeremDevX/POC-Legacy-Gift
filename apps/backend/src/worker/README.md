# Worker

## Role
Host background check-in polling and escalation orchestration.

## Responsibilities
- Evaluate overdue conditions.
- Trigger follow-up workflow steps outside HTTP request handling.

## Structure
- `strategy-a-worker.ts`: Manual worker tick entry point for overdue checks, grace windows, and quorum escalation.

## Entry points
- `strategy-a-worker.ts`

## Dependencies
- `../services`
- `../store`
- `../domain`

## Run and test
- `npm run test --workspace @legacygift/backend -- strategy-a`

## Notes
- The worker stays manual and deterministic in phase 04 so scenarios can replay the same tick timeline exactly.
