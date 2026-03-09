# AGENTS.documentation.md - Documentation Consistency and Linearity Guide

## 1. Role

`AGENTS.md` must also be loaded.

Documentation is part of the deliverable.

This guide defines how repository documentation stays current, linear, homogeneous, code-adjacent, and maintainable.

## 2. Documentation goals

- [MUST] Preserve a linear reading flow from purpose to usage to details.
- [MUST] Preserve a consistent section order across the repository.
- [MUST] Keep one current source of truth per topic.
- [MUST] Keep documentation concise, practical, and close to code or boundary ownership.
- [MUST] Keep wording in English, neutral, direct, and maintainable.

## 3. Core documentation principles

- [MUST] Document the current system, not aspirational futures.
- [MUST] Update documentation in the same work block as code changes.
- [MUST] Keep one primary document per topic.
- [MUST] Place docs close to the code, feature, or boundary they describe.
- [MUST] Remove stale sections exposed by the change.
- [MUST] Prefer small local docs over giant central docs.
- [MUST] Split docs when one document covers multiple ownership boundaries, workflows, or modules.
- [MUST] Keep examples aligned with real behavior.
- [MUST] Keep important folders documented with `README.md`.

## 4. What “linear and homogeneous” means

Documentation [MUST] follow a predictable reading order when relevant:

1. Role / Purpose
2. Responsibilities or scope
3. Structure
4. Entry points
5. Main flow or lifecycle
6. Contracts or data shape
7. Dependencies
8. Run / test / operations notes
9. Risks, caveats, or non-obvious decisions

Additional rules:

- [MUST] Keep the same topic in one linear path, not scattered across unrelated sections.
- [MUST] Keep section ordering stable for similar document types.
- [MUST] Avoid forcing readers to reconstruct the system from mixed-purpose notes.
- [MUST] Keep explanation flow from high-level role to concrete usage and caveats.

## 5. Writing style

- [MUST] Write in English.
- [MUST] Use neutral, direct present tense.
- [MUST] Use short paragraphs.
- [MUST] Make statements explicit.
- [MUST] Prefer behavior and intent over marketing language.
- [MUST] Avoid vague placeholders such as `misc`, `helper stuff`, or `TBD`.
- [MUST] Use bullets only when structure is clearer.
- [SHOULD] Include examples when needed to remove ambiguity.
- [MUST] Avoid redundant repetition across neighboring documents.

## 6. README standard for important folders

Unless a narrower local convention exists, folder or module `README.md` files [MUST] use this structure:

1. `# <Folder or module name>`
2. `## Role`
3. `## Responsibilities`
4. `## Structure`
5. `## Entry points`
6. `## Contracts` when relevant
7. `## Dependencies`
8. `## Run and test` when relevant
9. `## Notes` or `## Risks` when relevant

Additional rules:

- [MUST] Keep the README aligned with the actual folder contents.
- [MUST] Update structure sections when files or modules move.
- [MUST] Remove sections that no longer match reality.

## 7. API documentation standard

API docs [MUST] include, when relevant:

- purpose
- endpoints or handlers
- authentication and authorization notes
- request shape
- response shape
- errors
- side effects
- examples
- consumer notes

Additional rules:

- [MUST] Keep examples aligned with the real contract.
- [MUST] Call out breaking or compatibility-relevant behavior explicitly.
- [MUST] Align API docs with `AGENTS.api.md`.

## 8. UI documentation standard

UI docs [MUST] include, when relevant:

- purpose
- route or scope
- main user states
- main actions
- dependencies
- accessibility or UX notes
- testing notes

Additional rules:

- [MUST] Describe real user-visible states.
- [MUST] Keep UI wording aligned with domain wording.
- [MUST] Avoid screenshot-only documentation when text can state the rule more clearly.

## 9. Data and migration documentation standard

Data or migration docs [MUST] include, when relevant:

- purpose
- main entities or tables
- constraints and invariants
- query or indexing notes
- migration or rollout notes
- backfill or operational notes
- verification steps

Additional rules:

- [MUST] Document operational caveats for risky data changes.
- [MUST] Keep verification steps concrete.
- [MUST] Align data docs with `AGENTS.data.md` and `AGENTS.domain.md` when business rules are encoded in data shape.

## 10. Documentation maintenance rules

- [MUST] Update docs in the same work block as behavior or contract changes.
- [MUST] Keep one current source of truth per topic.
- [MUST] Replace or remove stale content instead of layering contradictory notes on top.
- [MUST] Update navigation or cross-links when file locations or ownership boundaries change.
- [MUST] Keep docs reviewable in the same change set as the code they describe.
- [ONLY IF NEEDED] Create a new document when a topic has separate ownership, workflow, or lifecycle that no longer fits a shared document cleanly.

## 11. Review checklist for docs

- [MUST] Verify the document reflects the current system.
- [MUST] Verify section order is linear and consistent with sibling docs.
- [MUST] Verify terminology matches code, UI, API, and domain language.
- [MUST] Verify examples still run or still describe real behavior.
- [MUST] Verify stale sections were removed.
- [MUST] Verify the document sits close to the owned code or boundary.
- [MUST] Verify folder READMEs match actual structure.
- [MUST] Verify public docs match public behavior.

## 12. Anti-patterns

- [MUST NOT] Document future intentions as current behavior.
- [MUST NOT] Keep multiple conflicting sources of truth for one topic.
- [MUST NOT] Use giant catch-all docs for unrelated modules.
- [MUST NOT] Leave stale sections in place after behavior changes.
- [MUST NOT] Scatter one workflow across unrelated documents without a clear primary home.
- [MUST NOT] Use vague placeholders instead of explicit wording.
- [MUST NOT] Treat docs as optional follow-up work after implementation.
