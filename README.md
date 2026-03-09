# LegacyGift POC

## Role
Provide a local proof of concept that compares two gift-triggering strategies for the MVP decision.

## Responsibilities
- Run both strategies locally with one documented command path.
- Keep scenario replay deterministic and observable.
- Expose enough evidence to justify an MVP recommendation without external integrations.

## Structure
- `apps/backend`: Express API, simulation runtime, strategy orchestration, and in-memory store.
- `apps/frontend`: React single-page scenario runner and observability UI.
- `packages/shared`: shared TypeScript contracts and scenario metadata.
- `implementation-plan`: ordered execution phases and delivery tracker.

## Entry points
- Root dev command: `npm run dev`
- Frontend UI: `http://localhost:5173`
- Backend API: `http://localhost:3001/api`
- Progress tracker: `implementation-plan/00-global-tracker.md`

## Main flow
Strategy A keeps the decision inside the product boundary. A missed check-in becomes overdue, a worker tick can start escalation after the grace period, and delivery happens only when the trusted-contact quorum is reached.

Strategy B simulates an external civil-status provider. A provider check can confirm, delay, block, or fail the decision depending on the mock mode. The UI keeps that dependency visible through provider outcomes, uncertainty messages, and comparison counters.

```mermaid
flowchart LR
  A[Strategy A] --> A1[Missed check-in]
  A1 --> A2[Worker tick]
  A2 --> A3[Trusted-contact quorum]
  A3 --> A4[Triggered or blocked]
  B[Strategy B] --> B1[Provider check]
  B1 --> B2[Confirmed, delayed, ambiguous, unavailable]
  B2 --> B3[Triggered, pending, blocked, or unavailable]
```

## Scope

### In scope
- React frontend and Express backend in TypeScript
- Deterministic local simulation with replayable reset
- Seven mandatory scenarios across both strategies
- Event logs, reason codes, decision sources, and uncertainty exposure

### Out of scope
- Real civil-status integrations
- Legal proof or regulatory claims
- Authentication, billing, notifications, or production hardening
- Realtime transport beyond normal HTTP requests

## Run and test

### Prerequisites
- Node.js 22+
- npm 10+

### Canonical local launch path
1. `npm install`
2. `npm run dev`
3. Open `http://localhost:5173`

The frontend proxies `/api` requests to `http://localhost:3001`, so no extra local setup is required for the POC baseline.

### Verification commands
- `npm run format:check`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`

## Scenario execution guide
Use the scenario launcher in the UI, inspect the state panels and event journal, then use `Reset simulation` before replaying another path.

| ID | Scenario | Strategy | Purpose | Expected observation |
|---|---|---|---|---|
| `scenario-01` | On-time check-in | A | Validate the nominal monitoring path | The gift stays `monitoring`, the next check-in deadline moves forward, and no quorum event appears. |
| `scenario-02` | Late recovery | A | Validate recovery after a missed deadline | A worker tick shows `check-in-overdue`, then a late owner check-in returns the gift to `monitoring` before any delivery. |
| `scenario-03` | Trusted-contact quorum | A | Validate the escalation path | A worker tick starts quorum, both contacts approve, and the gift reaches `triggered` with reason `quorum-reached`. |
| `scenario-04` | Provider unavailable | B | Validate external dependency failure | A provider check leaves the gift in `provider-unavailable` with explicit uncertainty and no trigger. |
| `scenario-05` | Ambiguous provider result | B | Validate inconclusive external evidence | The provider result blocks delivery, the end state is `blocked`, and the uncertainty explains the ambiguity. |
| `scenario-06` | Delayed provider signal | B | Validate latency without final evidence | The gift becomes `provider-pending`, with external dependency still visible and no delivery. |
| `scenario-07` | Confirmed provider signal | B | Validate the optimistic external path | One provider check triggers delivery and keeps the external dependency count visible after the trigger. |

Replay expectation for all seven scenarios: `Reset simulation` must clear the active scenario, remove prior gift state, and allow the same action sequence to reproduce the same end state and journal evidence.

## Strategy comparison summary
Strategy A is fully controllable inside the product. Its timeline depends on local deadlines, a worker tick, and explicit trusted-contact responses. The tradeoff is slower resolution when the owner is unreachable, but the system remains observable and does not depend on an external registry.

Strategy B can trigger faster in the confirmed-signal case, but the POC shows that delivery readiness is coupled to dependency availability, provider latency, and provider ambiguity. Scenarios 04, 05, and 06 show three distinct non-delivery outcomes caused by the external signal itself, not by local workflow state.

## What this POC demonstrates
- Scenarios 01 and 02 show that Strategy A can preserve user recovery paths without accidentally triggering delivery.
- Scenario 03 shows that Strategy A can escalate deterministically and only trigger after a 2/2 quorum.
- Scenarios 04, 05, and 06 show that Strategy B needs explicit uncertainty handling because unavailable, ambiguous, and delayed signals lead to different operational states.
- Scenario 07 shows that Strategy B can be fast when the provider is conclusive, but the evidence still originates outside the product boundary.
- Across all scenarios, the journal and comparison counters make decision source, blocking causes, and dependency load reviewable.

## Evidence references
- Backend scenario replay: `apps/backend/test/simulation-scenarios.test.ts`
- Backend API contract coverage: `apps/backend/test/simulation-api.test.ts`
- Frontend orchestration coverage: `apps/frontend/src/state/simulation-runner.test.ts`
- Frontend transport parsing: `apps/frontend/src/api/simulation.test.ts`
- Frontend verification rendering: `apps/frontend/src/components/ScenarioVerificationPanel.test.tsx`

## POC limitations
- Strategy B uses a mock provider only. No registry, legal, or civil-status integration is implemented.
- The repository uses in-memory state for deterministic replay, not production persistence.
- Security, authentication, alert delivery, audit retention, and SLA behavior are out of scope.
- Automated checks passed in sandbox, but the final browser click-through across all seven scenarios still needs one manual smoke pass in a browser-capable environment.

## MVP conclusion
The POC supports Strategy A as the better MVP baseline: check-in plus worker-driven escalation plus trusted-contact quorum keeps the workflow controllable, reviewable, and independent from external registry uncertainty. Strategy B remains useful as a future exploration track, but the observed unavailable, ambiguous, and delayed states show that it adds operational dependency and uncertainty before the MVP has proven the core delivery workflow.

## Notes
- Shared contracts are built before backend and frontend type or build checks.
- API contract tests run in memory because the sandbox does not allow socket binding during automated verification.
