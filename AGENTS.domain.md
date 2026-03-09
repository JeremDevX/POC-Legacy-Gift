# AGENTS.domain.md - Domain Rules, Invariants, and Workflow Guide

## 1. Role

`AGENTS.md` must also be loaded.

This guide defines how business rules, invariants, state transitions, workflow decisions, and domain permissions are modeled, enforced, tested, and documented.

## 2. Typical guide combinations

- Backend or frontend work where business decisions matter:
  - `AGENTS.md` + `AGENTS.domain.md` + impacted layer guides
- Domain rules that affect request or response semantics:
  - `AGENTS.md` + `AGENTS.domain.md` + `AGENTS.api.md`
- Domain rules that affect schema, indexing, or persistence:
  - `AGENTS.md` + `AGENTS.domain.md` + `AGENTS.data.md`
- Domain rules that affect public behavior or documentation:
  - `AGENTS.md` + `AGENTS.domain.md` + `AGENTS.documentation.md`

## 3. Domain goals

- [MUST] Keep one clear source of truth per business rule.
- [MUST] Make state transitions and invariants explicit.
- [MUST] Keep domain language stable across backend, frontend, and docs.
- [MUST] Separate business decisions from transport and persistence details.
- [MUST] Protect important rules with focused regression coverage.

## 4. Ubiquitous language

- [MUST] Use one consistent term per domain concept.
- [MUST] Align code, API fields, UI labels, and documentation with the same domain meaning.
- [MUST] Rename ambiguous technical placeholders when they obscure business intent.
- [MUST] Avoid synonyms for the same domain concept across layers.
- [MUST] Load `AGENTS.documentation.md` when public terminology changes.

## 5. Rule ownership and placement

- [MUST] Give each business rule one clear home.
- [MUST] Keep UI mirroring as UX assistance only, not as the sole enforcement point.
- [MUST] Keep domain rules out of transport-only adapters when those rules matter beyond one endpoint or screen.
- [MUST] Keep persistence details from becoming the accidental source of business truth unless the database is intentionally enforcing the rule.
- [MUST] Move duplicated rule logic into one authoritative place when duplication appears.
- [ONLY IF NEEDED] Duplicate a simple derived check in the UI for UX, while keeping server enforcement authoritative.

## 6. Invariants and state transitions

- [MUST] Define allowed transitions explicitly.
- [MUST] Define forbidden transitions explicitly when the workflow can be misused.
- [MUST] Make entry conditions and exit conditions clear for each meaningful state.
- [MUST] Keep lifecycle rules testable without reading unrelated transport or persistence code.
- [MUST] Avoid hidden transitions triggered by unrelated side effects.
- [MUST] Make irreversible transitions explicit.

## 7. Commands, decisions, and side effects

- [MUST] Distinguish commands from resulting side effects.
- [MUST] Make the decision point explicit before side effects occur.
- [MUST] Keep side effects dependent on successful domain decisions.
- [MUST] Define when side effects are synchronous, deferred, retried, or best-effort.
- [MUST] Avoid mixing rule evaluation with transport mapping in the same unit.

## 8. Domain permissions vs technical permissions

- [MUST] Separate authentication and transport authorization from domain eligibility.
- [MUST] Express business denial reasons clearly.
- [MUST] Avoid collapsing all denials into generic forbidden responses internally.
- [MUST] Keep permission decisions explainable through domain language when the business rule matters.
- [MUST] Test permission-sensitive workflows directly.

## 9. Time, money, quantity, and thresholds

- [MUST] Use correct types for money, time, thresholds, and quantities.
- [MUST] Avoid float-based money logic.
- [MUST] Make rounding rules explicit when money is involved.
- [MUST] Use timezone-aware handling where time rules matter.
- [MUST] Make threshold comparisons explicit at the boundary condition.
- [MUST] Avoid implicit unit assumptions.

## 10. Errors and behavior semantics

- [MUST] Make domain denials explicit when they matter to users or consumers.
- [MUST] Use domain-specific errors or codes when they improve handling or observability.
- [MUST] Keep technical failures distinct from business denials.
- [MUST] Map domain outcomes to API or UI semantics deliberately, not by accident.
- [MUST] Load `AGENTS.api.md` when domain behavior changes alter request or response semantics.

## 11. Testing expectations

- [MUST] Test rules directly, not only through distant endpoint or UI behavior.
- [MUST] Cover nominal, boundary, and forbidden cases for important rules.
- [MUST] Add regression tests for every changed business rule.
- [MUST] Keep domain tests readable and scenario-oriented.
- [SHOULD] Isolate rule-heavy workflows from unrelated transport setup where possible.
- [ONLY IF NEEDED] Rely on higher-level tests alone when the rule is simple and already isolated clearly through a stable contract boundary.

## 12. Documentation expectations

- [MUST] Document business-critical workflows, states, and denial reasons when they are onboarding-critical or public.
- [MUST] Keep terminology consistent across docs and code.
- [MUST] Update workflow docs in the same work block when a rule changes.
- [MUST] Load `AGENTS.documentation.md` when the rule affects public behavior, onboarding, or architecture boundaries.

## 13. Anti-patterns

- [MUST NOT] Duplicate the same business rule across frontend, backend, and data layers as separate authorities.
- [MUST NOT] Rely on the UI as the only enforcement point.
- [MUST NOT] Hide transitions in transport adapters or persistence helpers.
- [MUST NOT] Use floats for money.
- [MUST NOT] Use ambiguous time handling for deadline-sensitive rules.
- [MUST NOT] Merge business denials and technical failures into one generic outcome.
- [MUST NOT] Leave workflow states implicit when more than one meaningful state exists.
