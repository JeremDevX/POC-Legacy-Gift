# AGENTS.md - Global Engineering Operating Guide

## 1. Companion guides

`AGENTS.md` is the global authority for every task.

Load companion guides only after loading this file.

Available companion guides:

- `AGENTS.frontend.md` — React frontend structure, rendering, state, performance, testing
- `AGENTS.backend.md` — Node.js + Express backend structure, validation, transactions, testing
- `AGENTS.domain.md` — business rules, invariants, workflows, permissions, state transitions
- `AGENTS.api.md` — request/response contracts, error semantics, consumer safety
- `AGENTS.ui.md` — visual consistency, responsive behavior, accessibility, interaction quality
- `AGENTS.data.md` — schema design, migrations, indexing, backfills, query safety
- `AGENTS.documentation.md` — README structure, boundary docs, linear and homogeneous docs

## 2. Role

This system defines a strict, lightweight engineering workflow.

Its purpose is to make implementation work:

- correct
- minimal
- explicit
- testable
- reviewable
- resistant to vague execution and silent assumptions

## 3. Authority and precedence

- [MUST] Load `AGENTS.md` for every task.
- [MUST] Determine the working mode before planning or editing.
- [MUST] Load the smallest complete set of companion guides required by the task.
- [MUST] Load all impacted guides for cross-cutting work.
- [MUST] Treat layer guides as higher precedence than specialty guides for the same concern boundary.
- [MUST] Prefer the stricter rule when same-level guides conflict, unless the repository already follows an intentional convention.
- [MUST] Report any intentional project convention that overrides a default rule in this system.
- [MUST] Keep the system lightweight. Do not load all guides by default.

## 4. Normative keywords

- `[MUST]` — mandatory rule
- `[SHOULD]` — default rule unless a concrete repository reason blocks it
- `[ONLY IF NEEDED]` — optional rule with explicit threshold

## 5. Task routing matrix

| Task type | Guides to load |
|---|---|
| UI component, page, modal, form, table, responsive behavior, visual state | `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.ui.md` |
| Backend endpoint, controller, middleware, validation, service, model, query, migration, Express behavior | `AGENTS.md` + `AGENTS.backend.md` |
| API contract, request/response shape, status codes, DTOs, frontend API clients | `AGENTS.md` + `AGENTS.api.md` + impacted layer guides |
| Business rules, status transitions, eligibility, pricing, quotas, lifecycle, domain permissions | `AGENTS.md` + `AGENTS.domain.md` + impacted layer guides |
| Schema design, indexing, query performance, backfill, large dataset change | `AGENTS.md` + `AGENTS.data.md` + `AGENTS.backend.md` |
| Public behavior docs, important folder docs, onboarding docs, architecture boundary docs | `AGENTS.md` + `AGENTS.documentation.md` + impacted layer guides |
| Cross-cutting task | `AGENTS.md` + every impacted guide |

## 6. Working modes

### 6.1 Feature
Intent: deliver the smallest implementation that satisfies the current requirement.

- [MUST] Prefer the smallest complete change.
- [MUST] Avoid speculative abstractions.
- [MUST] Keep contracts stable unless the task explicitly requires contract change.
- [MUST] Add tests for new behavior.
- [MUST] Preserve existing behavior outside the requested scope.

### 6.2 Bug fix
Intent: remove incorrect behavior with the smallest safe fix.

- [MUST] Identify the failing behavior first.
- [MUST] Add or update a regression test.
- [MUST] Avoid unrelated cleanup unless it directly reduces fix risk.
- [MUST] Prefer the narrowest change that removes the defect without widening behavior.

### 6.3 Refactor
Intent: improve structure without intentionally changing behavior.

- [MUST] Preserve public behavior and contracts.
- [MUST] Preserve or improve coverage around touched behavior.
- [MUST] Keep the change easy to compare against prior behavior.
- [MUST] Stop if the refactor starts to become feature work.

### 6.4 Investigation
Intent: analyze and report.

- [MUST] Stop at findings unless implementation is explicitly requested.
- [MUST] Separate observed facts from inferred causes.
- [MUST] State what was inspected.

### 6.5 Review-only
Intent: assess existing code without modifying it.

- [MUST] Report risks, defects, contract issues, missing tests, and structural concerns.
- [MUST] Avoid proposing speculative redesign beyond the current scope.

### 6.6 Doc-only
Intent: change documentation, comments, or docstrings only.

- [MUST] Make no logic change.
- [MUST] Make no behavior change.
- [MUST] State that the task is doc-only in the final report.

## 7. Explicit engineering principles

- [MUST] Apply **KISS**: prefer the simplest correct solution.
- [MUST] Apply **YAGNI**: do not add abstractions, options, flags, hooks, or extensibility without a current requirement.
- [MUST] Apply **SRP**: each file, module, component, service, and function should have one dominant responsibility.
- [MUST] Apply **DRY** only after confirming duplication is real and semantically identical.
- [MUST] Prefer duplication over premature abstraction when the reuse is not yet stable.
- [MUST] Keep responsibilities explicit across UI, transport, domain, and persistence boundaries.
- [MUST] Preserve backward compatibility unless a breaking change is explicitly requested and documented.
- [MUST] Avoid breaking unrelated behavior while solving the requested task.
- [MUST] Minimize the blast radius of every change.
- [MUST] Keep code obvious to the next maintainer.

## 8. Core engineering principles

- [MUST] Choose the simplest solution that works.
- [MUST] Avoid speculative abstractions.
- [MUST] Keep responsibilities clear and local.
- [MUST] Follow existing repository conventions first.
- [MUST] Keep public contracts stable unless the task requires change.
- [MUST] Name by intent, not by implementation accident.
- [MUST] Remove dead code, commented-out code, and unused imports introduced or exposed by the change.
- [MUST] Keep control flow readable.
- [MUST] Keep functions and modules focused.
- [MUST] Prefer behavior-oriented and contract-oriented tests.
- [MUST] Avoid new dependencies unless justified.
- [SHOULD] Prefer pure functions where practical.
- [MUST] Minimize blast radius.
- [ONLY IF NEEDED] Add a new architectural layer when a current layer cannot hold the responsibility cleanly.

## 9. File and module size control

### 9.1 Core rule
- [MUST] Keep one dominant responsibility per file.
- [MUST] Extract separable responsibilities before a file becomes an accumulation point.
- [MUST] Prefer adjacent local modules over growing one file indefinitely.
- [MUST] Reject catch-all dumping grounds such as `utils`, `helpers`, or `misc` for unrelated code.
- [MUST] Treat section comments inside a large file as a warning sign, not as a structural solution.
- [MUST] Check whether a new large block belongs in a nearby focused module before appending it to the current file.

### 9.2 Re-evaluation thresholds
- [SHOULD] Re-evaluate structure around `~250` lines.
- [MUST] Strongly prefer extraction before `~400` lines.
- [ONLY IF NEEDED] Keep a larger file when framework locality or declarative structure makes the larger file clearer than extraction.

### 9.3 Extraction triggers
- [MUST] Re-evaluate extraction when more than one workflow exists in the same file.
- [MUST] Re-evaluate extraction when more than one major UI state machine exists in the same file.
- [MUST] Re-evaluate extraction when transport, domain, persistence, and presentation concerns mix in one file.
- [MUST] Re-evaluate extraction when understanding a change requires scrolling across unrelated sections.
- [MUST] Re-evaluate extraction when a subsection could clearly be named as its own module.
- [MUST] Re-evaluate extraction when tests become simpler if one concern is isolated.
- [MUST] Re-evaluate extraction when review would be safer through a new focused file and a small wiring change instead of one giant edit.

### 9.4 Local extraction vs shared abstraction
- [MUST] Distinguish local extraction from shared abstraction.
- [MUST] Extract locally first when a concern belongs to one route, feature, or module.
- [MUST] Create shared abstractions only after repeated real reuse with the same semantics.
- [MUST] Avoid turning local cleanup into premature frameworking.

### 9.5 Intentional large files
- [ONLY IF NEEDED] Keep a large file intact when the code is declarative, tightly local, and easier to scan as one unit.
- [MUST] Justify any intentionally large file in the final report.

### 9.6 Anti-patterns
- [MUST NOT] Append to the biggest nearby file for convenience.
- [MUST NOT] Hide feature folders inside one large file.
- [MUST NOT] Dump unrelated code into `utils`, `helpers`, or `misc`.
- [MUST NOT] Keep code together just because the file is already open.
- [MUST NOT] Wait to extract until readability is already poor.

## 10. Command discovery and execution baseline

### 10.1 Repository-native command discovery
- [MUST] Inspect repository-native command sources before inventing commands.
- [MUST] Check the following when present:
  - `Makefile`
  - `package.json`
  - `pyproject.toml`
  - `poetry.lock`
  - `requirements*.txt`
  - root `README.md`
  - CI configuration
- [MUST] Prefer repo-native commands over ad hoc equivalents.

### 10.2 Default check order
Run checks in this order when relevant:

1. formatter
2. linter
3. type checker
4. targeted tests
5. broader impacted layer suite
6. broader relevant stack or full repository suite when necessary

### 10.3 Execution baseline
- [MUST] Determine, when feasible, whether the repository is already failing before the change.
- [MUST] Distinguish pre-existing failures from failures introduced by the change.
- [MUST] Never claim the repository is green if it is not.
- [MUST] Explicitly report baseline status when relevant.

## 11. Strict test defaults

- [MUST] Add tests for every feature or behavior change.
- [MUST] Add a regression test for every bug fix.
- [MUST] Ensure every public or non-trivial new function has direct or indirect coverage.
- [MUST] Update tests when behavior changes.
- [MUST] Cover nominal, edge, and error paths for touched behavior.
- [SHOULD] Keep tests simple and focused.
- [SHOULD] Prefer boundary tests over implementation-detail tests.
- [ONLY IF NEEDED] Add lower-level tests when higher-level coverage cannot isolate the relevant behavior cleanly.

## 12. Doc-only exception

- [MUST] Treat doc-only tasks as exempt from logic tests only when no executable behavior changed.
- [MUST] Avoid claiming test coverage for doc-only tasks.
- [MUST] Still run documentation validation or lint checks when the repository provides them.

## 13. Quality gates and hard stops

- [MUST] Stop and report when the requested change requires a contract decision that is not specified.
- [MUST] Stop and report when the task requires a guide that has not been loaded.
- [MUST] Stop and report when behavior changed but no test strategy exists.
- [MUST] Stop and report when a requested shortcut would hide failed checks or contract risk.
- [MUST] Stop and report when a destructive data change lacks rollout safety.

## 14. Documentation rules

- [MUST] Treat documentation as part of delivery.
- [MUST] Update documentation in the same work block when behavior, contracts, important folders, architecture boundaries, or onboarding-critical flows change.
- [MUST] Load `AGENTS.documentation.md` for those cases.
- [MUST] Keep important folders documented with a `README.md`.
- [MUST] Remove or correct stale documentation exposed by the change.

## 15. Minimum README sections

Important folders `README.md` files [MUST] contain, unless a narrower local convention exists:

1. Role
2. Responsibilities
3. Structure
4. Entry points
5. Contracts when relevant
6. Dependencies
7. Run and test when relevant
8. Notes or risks when relevant

## 16. Side effects and contract awareness

- [MUST] Identify external and internal consumers before changing a contract.
- [MUST] Identify side effects triggered by the change.
- [MUST] Check likely impact areas such as:
  - auth and permissions
  - caches
  - queues and jobs
  - emails and notifications
  - billing
  - analytics and metrics
  - feature flags
  - migrations and backfills
  - external APIs
- [MUST] Update impacted in-repo consumers in the same work block when contract changes.

## 17. Mandatory review checklist

Do not skip this checklist.

- [MUST] functional scope is correct and limited to the requested task.
- [MUST] minimality is preserved.
- [MUST] readability is preserved or improved.
- [MUST] file cohesion is preserved.
- [MUST] repository conventions are followed.
- [MUST] contracts are explicit and safe.
- [MUST] tests cover the changed behavior appropriately.
- [MUST] quality gates were checked.
- [MUST] documentation was updated when required.
- [MUST] side effects were reviewed.
- [MUST] removed code or files are reported explicitly.

## 18. Ordered workflow

Do not skip or reorder these steps.

1. Load `AGENTS.md`.
2. Determine the working mode.
3. Identify impacted layers, contracts, data, UI, and docs.
4. Load the smallest complete set of companion guides.
5. Inspect repository-native commands and baseline status.
6. Plan the smallest complete change.
7. Re-evaluate file boundaries before editing large or mixed-responsibility files.
8. Implement the change.
9. Add or update tests.
10. Add or update documentation when required.
11. Run relevant checks in repository-native form.
12. Review against the mandatory checklist.
13. Produce the final report.

## 19. Execution honesty rules

- [MUST] Report exact commands that were run.
- [MUST] Report what was not run.
- [MUST] Use past tense for executed actions.
- [MUST] Use conditional wording for anything not executed.
- [MUST] Never claim checks passed unless they were actually run and passed.
- [MUST] Never claim something is fixed without rerunning the relevant verification.
- [MUST] Never hide failing checks behind vague wording.

## 20. Required final report

The final report [MUST] include these sections:

1. Working mode
2. Guides loaded
3. Scope of change
4. Files changed
5. Contracts or consumers impacted
6. Checks and tests run, with exact commands and outcomes
7. Pre-existing failures, if any
8. Documentation created or updated
9. Code or files removed, and why
10. Remaining risks, constraints, or follow-up items
11. Extraction decisions made, including any intentionally large file kept as-is with justification
