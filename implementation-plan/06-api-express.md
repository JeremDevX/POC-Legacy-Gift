# Phase 06 - API Express

## Role
Expose deterministic simulation endpoints to drive both strategies and make state/log data observable from UI and tests.

## Context imported from Phase 05
- Provider mode DTO: `CivilStatusProviderMode` with `unavailable`, `timeout`, `no_match`, `ambiguous_match`, `delayed_signal`, `confirmed_signal`, and `inconsistent_signal`. Provider results expose `provider`, `mode`, `outcome`, `observedAt`, `reasonCode`, `reliability`, `responseDelayMs`, `latencyMs`, `summary`, and optional `uncertainty`.
- Strategy state mapping: `monitoring` or `provider-unavailable` -> `provider-pending` on request; `confirmed_signal` -> `triggered`; `no_match`, `ambiguous_match`, and `inconsistent_signal` -> `blocked`; `unavailable` and `timeout` -> `provider-unavailable`; `delayed_signal` keeps `provider-pending`.
- Comparison metrics shape: `{ strategy, stepCount, blockingCount, externalDependencyCount, pendingDecisionCount, latestDecisionSource, latestReasonCode? }`.
- Decision code list: `provider-requested`, `provider-pending`, `provider-confirmed`, `provider-timeout`, `provider-unavailable`, `provider-ambiguous`, `provider-no-match`, `provider-inconsistent`.

## Inputs required
- `04-strategie-a-checkin-quorum.md`
- `05-strategie-b-etat-civil.md`
- Shared types package

## Expected outputs
- Express endpoints for reset, scenario seed, worker tick, simulations, and reads.
- Stable request/response contracts.
- API tests for nominal and error cases.

## Detailed action plan with DoD

### Action P6-A1 - Define API contract (request/response/errors)
What to do:
- Declare endpoint list and DTO shapes.
- Include consistent error model with machine-usable codes.

Expected artifacts:
- Contract types and route specs.

DoD:
- [ ] Required/optional/null fields are explicit.
- [ ] Error payload shape is consistent.
- [ ] Contract is consumed by frontend without ad-hoc parsing.

### Action P6-A2 - Implement reset and seed scenario endpoints
What to do:
- `POST reset` clears store and logs.
- `POST seed scenario` initializes one deterministic scenario state.

Expected artifacts:
- Controller + service handlers.

DoD:
- [ ] Scenario seed is replayable.
- [ ] Reset returns clean baseline state.
- [ ] Invalid scenario ID returns explicit validation error.

### Action P6-A3 - Implement action endpoints
What to do:
- Add worker tick endpoint.
- Add simulate check-in endpoint.
- Add trusted contact response endpoint.
- Add civil provider mode endpoint if runtime toggle is needed.

Expected artifacts:
- Action controllers and validators.

DoD:
- [ ] Invalid actions in wrong states are rejected with explicit reason.
- [ ] Idempotency/replay behavior is defined and tested.
- [ ] Every accepted action emits event logs.

### Action P6-A4 - Implement read endpoints
What to do:
- `GET state` for current status and comparison metrics.
- `GET events` for chronological logs.

Expected artifacts:
- Read controllers and mappers.

DoD:
- [ ] Responses contain all UI-required fields.
- [ ] Event ordering is deterministic.
- [ ] No internal-only data leaks.

### Action P6-A5 - Add boundary validation
What to do:
- Validate params/body for each endpoint.
- Reject unknown values and malformed payloads.

Expected artifacts:
- Validation schemas/middleware.

DoD:
- [ ] Invalid payloads return predictable 4xx response.
- [ ] Unknown enum values are rejected.
- [ ] Error codes enable frontend handling.

### Action P6-A6 - Add API contract tests
What to do:
- Test status codes and payload shapes.
- Test error behavior for invalid transitions and invalid input.

Expected artifacts:
- Endpoint integration tests.

DoD:
- [ ] Nominal + edge + error paths are covered.
- [ ] Tests assert contract fields explicitly.
- [ ] Contract drift is detectable.

## Exit criteria for Phase 06
- [ ] API can drive full simulation lifecycle.
- [ ] API contract is stable and tested.
- [ ] Global tracker updated for phase 06.

## Contexte à reporter vers le fichier suivant (Phase 07)
Copy these points into `07-front-react.md` status section once known:
- Final endpoint list and payload contracts.
- Error codes and user-facing message mapping.
- Action side effects expected by UI refresh.
- Event log schema and ordering guarantees.

## Next file
Continue with `07-front-react.md`.
