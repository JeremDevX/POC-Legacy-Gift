# Phase 05 - Stratégie B (Provider État Civil Simulé)

## Role
Implement a realistic mock external civil-status adapter to demonstrate uncertainty, delay, and dependency fragility without caricature.

## Context imported from Phase 04
Fill this before execution:
- Strategy A event naming for comparison: `check-in-overdue`, `quorum-started`, `quorum-response-recorded`, `gift-triggered`, `gift-blocked`, and `check-in-reported` for recovery.
- Timing behavior baseline: overdue starts exactly at `nextCheckInDueAt`; escalation starts when `now >= nextCheckInDueAt + gracePeriodHours`; a worker tick can apply both overdue and quorum start in the same run when the grace window is already elapsed.
- Decision code format: domain `reasonCode` values remain explicit and machine-usable (`deadline-reached`, `escalation-required`, `check-in-recovered`, `quorum-pending`, `quorum-reached`, `quorum-unreachable`).
- Internal certainty benchmark from strategy A: delivery occurs only after trusted-contact quorum reaches `CheckInPolicy.quorumRequired`, with no external dependency.

## Inputs required
- `03-domaine-etats.md`
- `04-strategie-a-checkin-quorum.md`

## Expected outputs
- Isolated adapter interface for civil provider simulation.
- Configurable modes and resulting state paths.
- Logs that expose external dependency risk and decision latency.

## Detailed action plan with DoD

### Action P5-A1 - Define civil provider interface
What to do:
- Create `CivilStatusProvider` contract with one query method returning structured outcomes.
- Include metadata fields for source reliability and response delay.

Expected artifacts:
- Adapter interface file.

DoD:
- [ ] Interface is backend-agnostic and mockable.
- [ ] Outcome payload is explicit (status, reason, uncertainty).
- [ ] No direct external API coupling.

### Action P5-A2 - Implement mock modes
What to do:
- Implement modes: `unavailable`, `timeout`, `no_match`, `ambiguous_match`, `delayed_signal`, `confirmed_signal`, `inconsistent_signal`.
- Ensure each mode maps to realistic uncertainty semantics.

Expected artifacts:
- Mock adapter implementation with mode switch.

DoD:
- [ ] Every required mode is executable.
- [ ] Output shape is consistent across modes.
- [ ] Delay and inconsistency behaviors are observable.

### Action P5-A3 - Implement strategy B decision orchestration
What to do:
- Build service that consumes provider outputs and maps to domain states.
- Distinguish pending, blocked, confirmed, unavailable states.

Expected artifacts:
- Strategy B service module.

DoD:
- [ ] State transitions are explicit and valid.
- [ ] Uncertainty reasons are never swallowed.
- [ ] Delivery path never bypasses domain guards.

### Action P5-A4 - Add evidential logging for external dependency
What to do:
- Log each provider call, mode, latency, and interpretation.
- Add decision-source markers showing external reliance.

Expected artifacts:
- Event log entries specific to provider usage.

DoD:
- [ ] Logs clearly show dependency boundaries.
- [ ] Ambiguous and inconsistent outcomes are traceable.
- [ ] Delay between request and actionable decision is measurable.

### Action P5-A5 - Build comparison signals for A vs B
What to do:
- Add counters/markers: steps count, blocking count, external dependency count.
- Keep metrics simple and deterministic.

Expected artifacts:
- Comparison helper output for UI/API.

DoD:
- [ ] Comparison is factual and not biased.
- [ ] Same metric style for both strategies.
- [ ] Metrics can be displayed in one panel.

### Action P5-A6 - Add strategy B tests
What to do:
- Add test for each provider mode.
- Assert final state and key log reasons.

Expected artifacts:
- Strategy B test suite.

DoD:
- [ ] 7 mode tests exist and pass.
- [ ] Ambiguous/no-match/inconsistent paths are covered.
- [ ] Timeout/unavailable paths are covered.

## Exit criteria for Phase 05
- [ ] Strategy B is fully simulable with configurable modes.
- [ ] Logs and outputs expose fragility transparently.
- [ ] Global tracker updated for phase 05.

## Contexte à reporter vers le fichier suivant (Phase 06)
Copy these points into `06-api-express.md` status section once known:
- Final provider interface contract.
- Mode names and response DTO.
- Strategy B decision codes and state mapping.
- Comparison metrics chosen for API/UI.

## Next file
Continue with `06-api-express.md`.
