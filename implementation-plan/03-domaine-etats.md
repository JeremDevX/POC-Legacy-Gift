# Phase 03 - Domaine et États

## Role
Implement the minimal domain model and explicit lifecycle transitions that both strategies consume.

## Context imported from Phase 02
Fill this before execution:
- Domain file locations: `apps/backend/src/domain` for backend rule implementation, `packages/shared/src/types/domain.ts` for shared status/event contracts.
- Shared status/event type names: `GiftStatus`, `DomainEventType`, `DomainEventSource`, `EventLogEntryDto`, `ScenarioId`.
- Naming constraints: shared cross-workspace contracts should be imported from `@legacygift/shared`; backend workflow modules stay under `services`, transport under `routes/controllers`, frontend orchestration under `state`.
- Structure caveats: current shared status and event values are phase-02 placeholders and should only expand if phase 03 scenarios require it.

## Inputs required
- `02-arborescence-projet.md`
- Shared contract folder from phase 02

## Expected outputs
- Domain entities and value objects for POC scope.
- Explicit state machine and transition guards.
- Domain-level tests for nominal/boundary/forbidden cases.

## Detailed action plan with DoD

### Action P3-A1 - Define domain entities and minimal fields
What to do:
- Create entities: `User`, `Gift`, `TrustedContact`, `CheckInPolicy`, `TriggerAttempt`, `CivilStatusSignal`, `EventLog`.
- Keep only fields required by scenarios and UI observability.

Expected artifacts:
- Domain type definitions.

DoD:
- [ ] No speculative fields.
- [ ] Every field maps to at least one scenario need.
- [ ] Terminology is consistent across backend/frontend/docs.

### Action P3-A2 - Define lifecycle states and semantic meaning
What to do:
- Implement the mandatory state set (or equivalent with same semantics).
- Document meaning and allowed actions per state.

Expected artifacts:
- `GiftStatus` enum/union and documentation table.

DoD:
- [ ] States are exhaustive for POC behavior.
- [ ] State meaning is unambiguous.
- [ ] UI labels can derive directly from domain meaning.

### Action P3-A3 - Implement transition rules
What to do:
- Implement explicit transition function/engine with allowed and forbidden paths.
- Include reasons for denials.

Expected artifacts:
- Transition module with guard logic.

DoD:
- [ ] Illegal transitions are blocked predictably.
- [ ] Transition decisions are testable without HTTP/UI.
- [ ] Denial reasons are machine-usable and human-readable.

### Action P3-A4 - Implement domain event log model
What to do:
- Create event type taxonomy and payload shape.
- Include timestamp, actor/source, decision reason.

Expected artifacts:
- Event log type and append utility.

DoD:
- [ ] Every state-changing action emits event log entries.
- [ ] Event source distinguishes worker/user/trusted/civil-provider/system.
- [ ] Timestamps are consistent and sortable.

### Action P3-A5 - Add domain tests
What to do:
- Cover nominal and forbidden transitions.
- Cover boundary checks: quorum threshold, overdue boundary, blocked cases.

Expected artifacts:
- Domain test suite.

DoD:
- [ ] Tests fail before implementation and pass after.
- [ ] At least one regression-style test per critical transition rule.
- [ ] Error and denial paths are covered.

### Action P3-A6 - Document domain glossary
What to do:
- Add a concise glossary with canonical terms.
- Align backend, frontend, and docs wording.

Expected artifacts:
- Glossary section in documentation.

DoD:
- [ ] No synonym drift between files.
- [ ] Domain words are reused consistently.
- [ ] Readers can map states to business meaning quickly.

## Exit criteria for Phase 03
- [ ] Domain model is complete for both strategies.
- [ ] State machine is explicit and tested.
- [ ] Global tracker updated for phase 03.

## Contexte à reporter vers le fichier suivant (Phase 04)
Copy these points into `04-strategie-a-checkin-quorum.md` status section once known:
- Final status enum values and transition guard names.
- Event log payload schema used by domain.
- Quorum threshold definition and boundary behavior.
- Domain denial reason codes to surface in logs/API.

## Next file
Continue with `04-strategie-a-checkin-quorum.md`.
