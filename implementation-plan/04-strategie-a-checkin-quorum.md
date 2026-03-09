# Phase 04 - Stratégie A (Check-in + Worker + Escalade + Quorum)

## Role
Implement the fully controlled internal strategy based on check-in deadlines, worker ticks, escalation, and trusted-contact quorum.

## Context imported from Phase 03
Fill this before execution:
- Status enum finalized: `monitoring | check-in-overdue | quorum-pending | provider-pending | provider-unavailable | triggered | blocked`
- Transition guard API: `applyGiftTransition()`, `evaluateTrustedContactQuorum()`, `isCheckInOverdue()`, `isTerminalStatus()`
- Event schema: `EventLogEntryDto { at, type, source, status, reasonCode?, reason?, detail? }`
- Quorum threshold definition: `CheckInPolicy.quorumRequired`; quorum is reached when `approvals >= quorumRequired` and unreachable when `approvals + pending < quorumRequired`

## Inputs required
- `03-domaine-etats.md`
- Domain state machine implementation

## Expected outputs
- Executable strategy A flow with deterministic ticks.
- Clear event logs from check-in to delivery/blocking.
- Unit/integration tests for each path.

## Detailed action plan with DoD

### Action P4-A1 - Implement check-in scheduling logic
What to do:
- Add next check-in due calculation from `CheckInPolicy`.
- Mark pending and overdue based on worker time.

Expected artifacts:
- Scheduling service module.

DoD:
- [ ] Due date logic is deterministic and testable.
- [ ] Overdue threshold behavior is explicit.
- [ ] No hidden time assumptions.

### Action P4-A2 - Implement worker tick behavior
What to do:
- Create `workerTick()` orchestrator.
- On each tick, evaluate pending gifts and apply transitions.

Expected artifacts:
- Worker module and service wiring.

DoD:
- [ ] Tick can be run manually and repeatedly.
- [ ] Tick is idempotent where applicable.
- [ ] Every decision is logged with source `worker`.

### Action P4-A3 - Implement reminder and escalation flow
What to do:
- After overdue, emit reminder event.
- If no recovery, move to escalation and request trusted contacts.

Expected artifacts:
- Escalation workflow module.

DoD:
- [ ] Escalation only starts from valid state.
- [ ] Reminder and escalation steps are distinguishable in logs.
- [ ] No delivery before quorum conditions.

### Action P4-A4 - Implement trusted contact responses and quorum logic
What to do:
- Record contact responses yes/no.
- Trigger delivery only when quorum is met (2/2 as requested).

Expected artifacts:
- Trusted contact decision service.

DoD:
- [ ] Responses are recorded once per contact safely.
- [ ] Quorum logic handles partial and negative responses.
- [ ] Delivery transition occurs only after valid quorum.

### Action P4-A5 - Handle recovery path (late check-in before full escalation)
What to do:
- If user checks in during grace window, cancel escalation progression.
- Transition to active/pending accordingly.

Expected artifacts:
- Recovery rules inside strategy A service.

DoD:
- [ ] Scenario 2 path is supported.
- [ ] Recovery reason is explicit in logs.
- [ ] No stale escalation side effects remain after recovery.

### Action P4-A6 - Add strategy A tests
What to do:
- Cover on-time check-in, missed then recovered, missed then quorum delivered.
- Include boundary timing and repeated tick behavior.

Expected artifacts:
- Strategy A test suite.

DoD:
- [ ] Critical paths are covered.
- [ ] Timing boundaries are tested.
- [ ] Tests prove deterministic behavior.

## Exit criteria for Phase 04
- [ ] Strategy A is fully executable and observable.
- [ ] Logs show a controlled decision chain.
- [ ] Global tracker updated for phase 04.

## Contexte à reporter vers le fichier suivant (Phase 05)
Copy these points into `05-strategie-b-etat-civil.md` status section once known:
- Final event names used in strategy A (for visual comparison).
- Time boundary behavior (grace windows, overdue criteria).
- Quorum decision codes and log format.
- Any ambiguity encountered and how it was resolved internally.

## Next file
Continue with `05-strategie-b-etat-civil.md`.
