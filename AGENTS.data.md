# AGENTS.data.md - Data Modeling, Migrations, and Query Safety Guide

## 1. Role

`AGENTS.md` must also be loaded.

This guide defines rules for schema design, constraints, migrations, backfills, indexing, query performance, deletion behavior, and operational verification.

## 2. Typical guide combinations

- Express model, ORM schema, migration, repository, or query work:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.data.md`
- Data changes driven by business rules:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.data.md` + `AGENTS.domain.md`
- Data changes affecting API contracts or documented behavior:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.data.md` + `AGENTS.api.md` + `AGENTS.documentation.md`

## 3. Data goals

- [MUST] Preserve data integrity.
- [MUST] Keep migrations deploy-safe and reviewable.
- [MUST] Optimize for real query paths.
- [MUST] Make large-data changes resumable and operationally safe where practical.
- [MUST] Align persistence choices with domain meaning.

## 4. Schema change strategy

- [MUST] Treat schema changes as operational changes, not only code changes.
- [MUST] Choose the safest strategy that fits the deployment model.
- [MUST] Use expand-and-contract for risky changes.
- [MUST] Call out destructive changes explicitly.
- [MUST] Use the repository-native migration mechanism for schema changes.
- [MUST] Separate persistence concerns from API or UI shape concerns.
- [MUST] Load `AGENTS.domain.md` when schema constraints express business rules.

## 5. Constraints and integrity

- [MUST] Enforce critical integrity in the database when possible.
- [MUST] Keep nullability, uniqueness, foreign keys, and delete behavior intentional.
- [MUST] Make defaults explicit.
- [MUST] Avoid using application code alone for invariants the database can safely guarantee.
- [MUST] Make enum-like fields and status representations deliberate.
- [MUST] Keep history or audit needs explicit where the domain requires them.

## 6. Migration safety

- [MUST] Include migrations for schema changes through the repository-native mechanism.
- [MUST] Keep migrations small enough to review.
- [MUST] Stay aware of deployment order.
- [MUST] Split schema change and backfill when risk is non-trivial.
- [MUST] Avoid combining unrelated schema changes in one migration set.
- [MUST] Document rollback or mitigation notes for risky migrations.
- [ONLY IF NEEDED] Stage multi-step rollout across multiple deploys when backward compatibility is required.

## 7. Backfills and bulk changes

- [MUST] Make large-data changes resumable when practical.
- [MUST] Batch work appropriately for memory and lock safety.
- [MUST] Keep progress observable for non-trivial backfills.
- [MUST] Avoid unbounded full-table rewrites in request paths.
- [MUST] Separate backfill code from hot request code.
- [MUST] Verify the post-backfill invariant.
- [ONLY IF NEEDED] Use job queues or administrative scripts when the data volume makes request-time processing unsafe.

## 8. Query performance

- [MUST] Optimize based on real access patterns.
- [MUST] Avoid N+1 behavior.
- [MUST] Choose indexes deliberately and account for write and storage cost.
- [MUST] Keep filtering, sorting, and pagination aligned with available indexes where needed.
- [MUST] Fetch only required data when the persistence tooling supports it.
- [MUST] Verify expensive query paths after structural changes.
- [SHOULD] Keep repeated complex query logic isolated in focused repository or query modules.

## 9. Concurrency and locking

- [MUST] Consider write races for uniqueness, counters, inventory-like values, quotas, and status transitions.
- [MUST] Keep transactions short.
- [MUST] Understand the lock behavior introduced by migration and write patterns.
- [MUST] Avoid read-then-write race windows when a single atomic database operation can enforce the rule.
- [MUST] Document concurrency assumptions when they are not obvious.

## 10. Deletion, retention, and history

- [MUST] Make deletion behavior explicit.
- [MUST] Choose hard delete, soft delete, archival, or retention intentionally.
- [MUST] Ensure delete behavior matches domain and compliance needs.
- [MUST] Document cascading effects.
- [MUST] Avoid hidden data loss through default delete behavior.
- [MUST] Keep recovery expectations explicit when deletes are reversible.

## 11. Testing and verification

- [MUST] Test changed constraints, query behavior, and migration-critical logic.
- [MUST] Verify nominal, edge, and failure cases when data rules change.
- [MUST] Test migration-related code paths when the repository already supports it.
- [MUST] Verify that changed queries still produce correct shape and performance assumptions.
- [SHOULD] Add focused tests for repository or query modules when they contain meaningful behavior.
- [ONLY IF NEEDED] Use integration-level data tests when lower-level tests cannot validate the real database behavior.

## 12. Documentation expectations

- [MUST] Document schema, rollout, backfill, or operational caveats when they matter to maintainers.
- [MUST] Update docs in the same work block when data behavior changes affect contracts, onboarding, or operations.
- [MUST] Load `AGENTS.documentation.md` when public behavior or operational understanding changes.

## 13. Anti-patterns

- [MUST NOT] Treat schema changes as low-risk code-only edits.
- [MUST NOT] Combine unrelated migrations for convenience.
- [MUST NOT] Put non-trivial backfills inside request handlers.
- [MUST NOT] Add indexes without considering write cost and storage impact.
- [MUST NOT] Leave delete behavior implicit.
- [MUST NOT] Rely on application checks alone for integrity the database can enforce.
- [MUST NOT] Grow one repository or model file into a mixed schema, query, migration, and business-rule dump.
