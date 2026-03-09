# Phase 08 - Scénarios Obligatoires

## Role
Implement, validate, and document the 7 mandatory scenarios with deterministic reset and replay behavior.

## Context imported from Phase 07
Fill this before execution:
- Scenario IDs/labels in UI: `scenario-01` On-time check-in; `scenario-02` Late recovery; `scenario-03` Trusted-contact quorum; `scenario-04` Provider unavailable; `scenario-05` Ambiguous provider result; `scenario-06` Delayed provider signal; `scenario-07` Confirmed provider signal
- Known UI constraints: single-page layout with one-column mobile baseline, two-column desktop comparator, scrollable event journal, and no dedicated provider-mode override controls yet
- API/UI fixes from phase 07: none required at the contract layer; frontend compensates for mutation endpoints returning refreshed state but not refreshed events by refetching the journal after each mutation
- Comparator fields displayed: status, latest decision source, latest reason code, step count, blocking count, external dependency count, pending decision count, next check-in due, escalation started, trigger attempt timing, trusted-contact state, and provider signal summary/uncertainty

## Inputs required
- `04-strategie-a-checkin-quorum.md`
- `05-strategie-b-etat-civil.md`
- `06-api-express.md`
- `07-front-react.md`

## Expected outputs
- 7 scenario seeders runnable from UI and API.
- Deterministic expected outcomes for each scenario.
- Replayability proof with reset.

## Detailed action plan with DoD

### Action P8-A1 - Create deterministic scenario seed registry
What to do:
- Implement scenario registry with fixed IDs and seed functions.
- Ensure same seed always produces same initial state.

Expected artifacts:
- Scenario seeding module.

DoD:
- [ ] Scenario ID list exactly matches required 1..7.
- [ ] Seeds are deterministic across runs.
- [ ] Each seed includes expected assertion metadata.

### Action P8-A2 - Implement Strategy A scenarios
What to do:
- Scenario 1: living user, on-time check-in.
- Scenario 2: missed check-in then late recovery before full escalation.
- Scenario 3: missed check-in, escalation, trusted contacts 2/2, delivery.

Expected artifacts:
- Seed logic + expected flow notes.

DoD:
- [ ] Each strategy A scenario reaches expected end-state.
- [ ] Logs include key transition reasons.
- [ ] Delivery occurs only in scenario 3.

### Action P8-A3 - Implement Strategy B scenarios
What to do:
- Scenario 4: provider unavailable.
- Scenario 5: ambiguous result.
- Scenario 6: delayed signal.
- Scenario 7: confirmed signal with explicit external dependency.

Expected artifacts:
- Provider mode seeds and expected outcome table.

DoD:
- [ ] Scenarios expose uncertainty/dependency visibly.
- [ ] Result reasons are explicit in logs/state.
- [ ] Confirmed signal still records external reliance.

### Action P8-A4 - Guarantee reset and replayability
What to do:
- Reset store and event logs before each scenario seed.
- Verify repeated executions produce identical outputs.

Expected artifacts:
- Reset orchestration and replay check notes.

DoD:
- [ ] No state leakage between scenarios.
- [ ] Event count and key transitions stay stable across reruns.
- [ ] Manual and API-triggered runs behave the same.

### Action P8-A5 - Add scenario verification table
What to do:
- Create one table mapping scenario → expected end state → key observations.
- Use this table in README later.

Expected artifacts:
- Scenario verification table document section.

DoD:
- [ ] All 7 scenarios documented.
- [ ] Each scenario has objective observation criteria.
- [ ] Table uses canonical domain language.

### Action P8-A6 - Smoke validate through UI
What to do:
- Run each scenario from UI.
- Confirm state panel, comparator, and event log render expected signals.

Expected artifacts:
- Smoke validation notes.

DoD:
- [ ] 7/7 scenarios launch successfully from UI.
- [ ] No silent failure path.
- [ ] Visible strategy difference is consistent with expected outcomes.

## Exit criteria for Phase 08
- [ ] All required scenarios are implemented and replayable.
- [ ] Expected outcomes are documented and observable.
- [ ] Global tracker updated for phase 08 (scenario coverage >= 7/7).

## Contexte à reporter vers le fichier suivant (Phase 09)
Copy these points into `09-tests-qualite.md` status section once known:
- Final expected output per scenario.
- Any flaky behavior and stabilization approach.
- Replayability evidence and reset guarantees.
- Remaining verification gaps.

## Next file
Continue with `09-tests-qualite.md`.
