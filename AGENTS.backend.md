# AGENTS.backend.md - Node.js + Express Backend Guide

## 1. Role

`AGENTS.md` must also be loaded.

This guide defines backend rules for Node.js + Express services. It covers routing, controllers, validation, services, persistence boundaries, transactions, idempotency, testing, and operational safety.

## 2. Typical guide combinations

- Backend CRUD, endpoint, controller, middleware, validation, service, or repository work:
  - `AGENTS.md` + `AGENTS.backend.md`
- Backend work that changes contracts:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.api.md`
- Backend work that changes business rules:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.domain.md`
- Backend work that changes schema, indexing, or query performance:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.data.md`
- Backend work that changes public behavior or folder documentation:
  - `AGENTS.md` + `AGENTS.backend.md` + `AGENTS.documentation.md`

## 3. Backend goals

- [MUST] Preserve correctness and safety.
- [MUST] Keep HTTP, validation, domain, and data concerns separated.
- [MUST] Keep API behavior predictable.
- [MUST] Preserve strong query performance and operational safety.
- [MUST] Stay idiomatic to Node.js + Express and aligned with the codebase.

## 4. Backend design principles

- [MUST] Apply SRP across router, controller, middleware, service, repository, and model boundaries.
- [MUST] Apply KISS: prefer direct control flow and explicit orchestration.
- [MUST] Apply YAGNI: do not introduce classes, layers, queues, events, or abstractions without a present need.
- [MUST] Preserve existing API behavior unless the contract change is explicit.
- [MUST] Keep side effects, writes, and workflow decisions obvious.
- [MUST] Avoid breaking consumers while changing internal implementation.
- [MUST] Prefer clear modules over clever indirection.

## 5. Code organization and boundaries

- [MUST] Follow the existing project structure first.
- [MUST] Keep responsibilities explicit across:
  - routers
  - controllers
  - validators or request schemas
  - middleware
  - services or use-cases
  - repositories or data-access modules
  - models or ORM schemas
- [MUST] Keep controllers thin.
- [MUST] Keep transport concerns out of domain logic.
- [MUST] Use services or use-cases for multi-step writes or workflows.
- [SHOULD] Use selectors or query modules for reusable complex reads when the codebase already does so.
- [ONLY IF NEEDED] Add a new layer when the current structure cannot hold the responsibility cleanly.
- [MUST] Avoid letting controller, validator, model, or service files become accumulation points.
- [MUST] Extract query builders, mappers, domain policies, or write workflows once mixed structure harms scanning or testing.
- [MUST] Prefer new focused local modules over long multi-purpose files when a second workflow or responsibility appears.

## 6. Models and server-side invariants

- [MUST] Enforce critical invariants on the server.
- [MUST] Place integrity rules in the database when the persistence layer can guarantee them safely.
- [MUST] Keep model defaults, nullability, uniqueness, and delete behavior intentional.
- [MUST] Keep derived state rules explicit.
- [MUST] Avoid relying on controller order or middleware accident to preserve invariants.
- [MUST] Load `AGENTS.domain.md` when invariants reflect business rules rather than pure technical constraints.

## 7. Query design and performance

- [MUST] Design queries around real access paths.
- [MUST] Avoid hidden N+1 behavior.
- [MUST] Fetch only the fields needed for the use case when the repository tooling supports it.
- [MUST] Make pagination, filtering, and ordering explicit.
- [MUST] Protect expensive query paths with allowlists and bounded inputs.
- [MUST] Verify index assumptions for repeated or latency-sensitive queries.
- [SHOULD] Keep read shape mapping close to the query boundary when it improves clarity and prevents over-fetching.

## 8. Choosing the right Express primitive

- [MUST] Use routers for route grouping and middleware composition.
- [MUST] Use middleware for cross-cutting transport concerns.
- [MUST] Use controllers for HTTP-level request handling and response shaping.
- [MUST] Use services or use-cases for business workflows and multi-step writes.
- [MUST] Use repositories or ORM modules for persistence concerns.
- [MUST] Avoid placing business workflow code in middleware.
- [MUST] Avoid placing data-access logic directly in routers.

## 9. Validation and serialization rules

- [MUST] Validate input at the boundary.
- [MUST] Distinguish field-level validation from cross-field or workflow validation.
- [MUST] Return clear status codes and error semantics for invalid input.
- [MUST] Keep serialization explicit when exposing a public response shape.
- [MUST] Avoid leaking raw persistence objects when the public contract needs a stable DTO shape.
- [MUST] Keep unknown input handling explicit.
- [SHOULD] Centralize reusable request schemas when multiple endpoints share the same transport contract.

## 10. Controller and permission rules

- [MUST] Keep controllers focused on:
  - reading input
  - invoking the correct workflow
  - mapping the response
  - returning the correct status code
- [MUST] Keep authorization checks explicit.
- [MUST] Distinguish technical permissions from domain decisions.
- [MUST] Keep filtering and ordering inputs allowlisted.
- [MUST] Avoid hidden fallback behavior that widens access accidentally.
- [MUST] Return consistent error shapes for permission denials and missing resources.

## 11. Transactions and side effects

- [MUST] Define clear transaction boundaries for multi-step writes.
- [MUST] Ensure side effects happen only after the primary decision succeeds.
- [MUST] Keep external side effects out of partially failed write paths.
- [MUST] Use outbox, queue, or deferred side-effect patterns when the architecture already provides them and consistency requires them.
- [MUST] Keep transactional code small.
- [MUST] Document non-obvious transactional assumptions.

## 12. Idempotency and concurrency

- [MUST] Identify endpoints or workflows that can be replayed.
- [MUST] Design create, retry, and webhook-like flows with idempotency in mind.
- [MUST] Handle concurrent writes where collisions are plausible.
- [MUST] Make uniqueness, optimistic locking, version checks, or retry behavior explicit when needed.
- [MUST] Avoid read-then-write races when the database can enforce the rule directly.

## 13. Testing expectations

- [MUST] Add regression tests for bug fixes.
- [MUST] Cover nominal, edge, and error paths for changed backend behavior.
- [MUST] Test the contract boundary when request shape, response shape, or status codes change.
- [MUST] Test authorization and permission-sensitive flows when touched.
- [MUST] Test transactional workflows and side effects when touched.
- [SHOULD] Keep endpoint tests focused and readable.
- [ONLY IF NEEDED] Add lower-level service or repository tests when endpoint tests cannot isolate the relevant rule or failure mode.

## 14. Operational and documentation expectations

- [MUST] Update docs when public behavior, folder structure, operational flow, or architecture boundaries change.
- [MUST] Load `AGENTS.documentation.md` for those cases.
- [MUST] Make migration, rollout, and environment assumptions explicit when relevant.
- [MUST] Log or instrument operationally important failures through the repository standard path when one exists.
- [MUST] Avoid logging secrets or sensitive payloads.

## 15. Anti-patterns

- [MUST NOT] Turn controllers into service layers.
- [MUST NOT] Put business rules in middleware by default.
- [MUST NOT] Hide query cost behind convenience helpers.
- [MUST NOT] Leak raw persistence models as public API contracts by accident.
- [MUST NOT] Grow one service file into a workflow dump.
- [MUST NOT] Perform external side effects before the write decision is durable enough.
- [MUST NOT] Rely on client-side checks for server authorization.
- [MUST NOT] Append a second unrelated workflow to an existing large controller or service when a focused local module would be clearer.
