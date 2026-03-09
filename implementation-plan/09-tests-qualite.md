# Phase 09 - Tests et Qualité

## Role
Run and document quality gates with explicit command evidence and clear separation between pre-existing and introduced issues.

## Context imported from Phase 08
Fill this before execution:
- Scenario expected outputs: `scenario-01` ends in `monitoring` after an on-time owner check-in; `scenario-02` ends in `monitoring` after overdue + quorum-started + late recovery; `scenario-03` ends in `triggered` after 2/2 trusted-contact approval; `scenario-04` ends in `provider-unavailable`; `scenario-05` ends in `blocked` with `provider-ambiguous`; `scenario-06` ends in `provider-pending`; `scenario-07` ends in `triggered` with `provider-confirmed`
- Known flaky points: none observed in automated runs; scenario actions are deterministic because all timestamps are fixed inputs and every seed resets the in-memory store
- Replayability evidence: backend `simulation-scenarios.test.ts` reseeds each scenario after `reset()` and asserts identical state/event outputs across both runs; shared scenario metadata also exposes replay checks in the UI
- Remaining verification gaps: manual browser click-through for 7/7 scenario launches was not run in this sandbox; frontend behavior was validated through transport tests, static render coverage for the verification panel, and a production build

## Inputs required
- Full implementation from phases 01-08
- Repo-native command scripts

## Expected outputs
- Test suites for changed behavior.
- Quality gate results with exact commands and outcomes.
- Baseline vs introduced failure distinction.

## Detailed action plan with DoD

### Action P9-A1 - Confirm baseline vs current behavior
What to do:
- Re-run baseline checks from phase 01.
- Compare with current check results.

Expected artifacts:
- Baseline comparison notes.

DoD:
- [ ] Baseline status is explicitly restated.
- [ ] New failures are separated from pre-existing ones.
- [ ] No ambiguous wording on check status.

### Action P9-A2 - Run formatter and linter
What to do:
- Execute repo-native format/lint commands.
- Fix issues introduced by implementation.

Expected artifacts:
- Lint/format command outputs recorded.

DoD:
- [ ] Commands and outcomes captured exactly.
- [ ] No style debt introduced by new files.
- [ ] Lint warnings justified or resolved.

### Action P9-A3 - Run type checks
What to do:
- Run TS checks across backend/frontend/shared.
- Resolve typing drift at package boundaries.

Expected artifacts:
- Typecheck result log.

DoD:
- [ ] No unresolved type errors in touched scope.
- [ ] Shared contracts compile consistently.
- [ ] Error handling types are explicit.

### Action P9-A4 - Run targeted tests
What to do:
- Run domain tests.
- Run strategy A/B tests.
- Run API contract tests.

Expected artifacts:
- Test run summary by suite.

DoD:
- [ ] Domain transition tests pass.
- [ ] Strategy mode tests pass.
- [ ] API endpoint tests pass.

### Action P9-A5 - Run frontend verification
What to do:
- Execute frontend tests/smoke checks.
- Validate critical user-visible states.

Expected artifacts:
- Frontend verification results.

DoD:
- [ ] Scenario launch and log rendering are covered.
- [ ] Loading/error/empty states are covered.
- [ ] No critical regression in controls (reset/tick).

### Action P9-A6 - Record hard evidence in tracker
What to do:
- Update global tracker journal with each command/outcome.
- Add unresolved constraints as follow-up notes.

Expected artifacts:
- Updated `00-global-tracker.md`.

DoD:
- [ ] All executed commands are listed exactly.
- [ ] Non-executed checks are clearly declared as not run.
- [ ] Outcome statements are honest and verifiable.

## Exit criteria for Phase 09
- [ ] Quality gates relevant to touched behavior executed.
- [ ] Results documented with exact commands.
- [ ] Global tracker updated for phase 09.

## Contexte à reporter vers le fichier suivant (Phase 10)
Copy these points into `10-readme-soutenance.md` status section once known:
- Verified command list and pass/fail status.
- Known constraints and what was intentionally not run.
- Evidence links for scenario behavior.
- Residual risk list to include in final docs.

## Next file
Continue with `10-readme-soutenance.md`.
