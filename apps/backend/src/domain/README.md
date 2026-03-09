# Domain

## Role
Contain backend-owned domain entities, state transitions, and denial semantics.

## Responsibilities
- Implement the state machine used by both strategies.
- Keep business rules isolated from Express and storage details.

## Structure
- `entities.ts`: Minimal domain entities and value objects for strategy A and B.
- `gift-state-machine.ts`: Explicit lifecycle transitions, quorum checks, and overdue boundary helpers.
- `event-log.ts`: Shared event-log entry builder and append utility.

## Entry points
- `entities.ts`
- `gift-state-machine.ts`
- `event-log.ts`

## Contracts

### Glossary
- `User`: Gift owner monitored by the POC.
- `Gift`: Scenario aggregate that tracks the current lifecycle status and strategy-specific metadata.
- `TrustedContact`: Contact who can confirm a likely death during strategy A escalation.
- `CheckInPolicy`: Check-in cadence, grace window, and quorum threshold for strategy A.
- `TriggerAttempt`: One delivery decision attempt with final outcome evidence.
- `CivilStatusSignal`: Provider-side signal or uncertainty returned by strategy B.
- `EventLog`: Ordered list of domain events exposed to the API and UI.

### Gift lifecycle

| Status | Meaning | Allowed next actions |
|---|---|---|
| `monitoring` | Normal active monitoring state. | User check-in, overdue detection, provider request, explicit blocking. |
| `check-in-overdue` | The check-in deadline is reached and strategy A must decide the next step. | Recovery check-in, escalation to trusted-contact quorum, explicit blocking. |
| `quorum-pending` | Trusted contacts are being collected and the gift cannot trigger yet. | Recovery check-in, trigger on quorum reached, block when quorum becomes impossible. |
| `provider-pending` | Strategy B is waiting for a civil-status provider result. | Trigger on confirmation, mark provider unavailable, block on ambiguous/no-match/inconsistent result. |
| `provider-unavailable` | Strategy B cannot proceed because the provider is unavailable or timed out. | Retry provider request, explicit blocking. |
| `triggered` | Terminal delivery state. | No further transition. |
| `blocked` | Terminal non-delivery state with an explicit reason. | No further transition. |

## Dependencies
- `@legacygift/shared`

## Run and test
- `npm run test --workspace @legacygift/backend -- gift-state-machine`
- `npm run test --workspace @legacygift/backend -- strategy-b`
- `npm run typecheck --workspace @legacygift/backend`

## Notes
- Keep one authoritative home per business rule.
- `CheckInPolicy.quorumRequired` is the authoritative threshold. Quorum is reached when approvals are greater than or equal to the threshold and unreachable when approvals plus pending responses fall below it.
- `isCheckInOverdue()` treats the exact due timestamp as overdue.
- Strategy B keeps three explicit evidence points in order: provider request, provider result, and workflow interpretation.
- `provider-pending` and `provider-timeout` remain explicit reason codes so delay and outage are distinguishable in logs.
