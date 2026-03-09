# AGENTS.api.md - API Contract and Consumer Safety Guide

## 1. Role

`AGENTS.md` must also be loaded.

This guide defines how API contracts are owned, evolved, tested, and documented across backend producers and frontend consumers.

## 2. Typical guide combinations

- Express route, controller, request/response contract, or validation boundary work:
  - `AGENTS.md` + `AGENTS.api.md` + `AGENTS.backend.md`
- React API client work:
  - `AGENTS.md` + `AGENTS.api.md` + `AGENTS.frontend.md`
- API changes driven by business rules:
  - `AGENTS.md` + `AGENTS.api.md` + `AGENTS.domain.md`
- API changes needing docs or schema updates:
  - `AGENTS.md` + `AGENTS.api.md` + `AGENTS.documentation.md`

## 3. API goals

- [MUST] Keep contracts stable and predictable.
- [MUST] Evolve contracts safely for producers and consumers.
- [MUST] Keep error semantics clear.
- [MUST] Keep naming, typing, and nullability consistent.
- [MUST] Keep documentation aligned with real behavior.

## 4. Contract ownership

- [MUST] Treat the API contract as a product boundary.
- [MUST] Identify producers and consumers before changing a contract.
- [MUST] Identify whether the contract is internal, public, versioned, or user-facing.
- [MUST] Define one authoritative request and response shape per endpoint or handler.
- [MUST] Avoid letting persistence shape become the default contract by accident.

## 5. Change classification

- [MUST] Classify every contract change as additive, behavioral, or breaking.
- [MUST] Prefer additive change over breaking change when possible.
- [MUST] Call out breaking changes explicitly.
- [MUST] Update all in-repo consumers in the same work block for any contract change.
- [MUST] Report impacted consumers in the final report.
- [ONLY IF NEEDED] Preserve a compatibility layer when immediate consumer migration is not possible.

## 6. Request design

- [MUST] Keep required and optional fields explicit.
- [MUST] Keep nullability explicit.
- [MUST] Keep filtering, ordering, and pagination behavior explicit.
- [MUST] Bound list and search inputs.
- [MUST] Validate request shape at the boundary.
- [MUST] Reject unknown or unsupported request behavior deliberately when the contract requires strictness.
- [SHOULD] Keep transport field naming consistent across related endpoints.

## 7. Response design

- [MUST] Return stable, deliberate shapes.
- [MUST] Keep field meaning explicit.
- [MUST] Keep nullability consistent across similar endpoints.
- [MUST] Avoid polymorphic response shapes unless the contract truly requires them.
- [MUST] Avoid leaking internal identifiers, foreign keys, or persistence-only fields by accident.
- [MUST] Keep pagination metadata and collection envelopes consistent where the API style uses them.
- [SHOULD] Map backend-specific entities into contract-safe DTOs when the public shape differs from persistence shape.

## 8. Error model

- [MUST] Use correct HTTP status codes.
- [MUST] Keep error shapes consistent across endpoints.
- [MUST] Include machine-usable identifiers or codes when consumers need stable handling.
- [MUST] Distinguish validation, authentication, authorization, not-found, conflict, and server-failure semantics clearly.
- [MUST] Keep domain denials distinguishable when the domain meaning matters.
- [MUST] Avoid free-form, unstable error payloads in established APIs.

## 9. Consumer safety

- [MUST] Consider consumer parsing, validation, and fallback behavior before changing fields or nullability.
- [MUST] Treat renamed fields, removed fields, changed enum values, and changed defaults as contract risks.
- [MUST] Keep ordering and pagination semantics stable when consumers depend on them.
- [MUST] Update examples and documentation when the contract changes.
- [MUST] Avoid silent behavioral changes behind an unchanged schema.

## 10. Express handlers, DTOs, and frontend API clients

- [MUST] Keep Express handlers thin.
- [MUST] Keep DTO mapping explicit.
- [MUST] Keep frontend API clients as transport adapters, not rule engines.
- [MUST] Centralize contract-shape knowledge in boundary code rather than scattering it across components or services.
- [MUST] Keep serialization and deserialization behavior explicit when dates, money, enums, or nested objects are involved.
- [MUST] Load the impacted layer guide along with this guide.

## 11. Testing expectations

- [MUST] Add contract-boundary tests when request shape, response shape, status codes, or error payloads change.
- [MUST] Cover nominal, edge, and error cases.
- [MUST] Update consumer tests when consumer parsing or handling changes.
- [MUST] Verify serialization behavior for dates, numbers, enums, and nullable fields when touched.
- [SHOULD] Keep contract tests readable through explicit fixtures and expected payloads.
- [ONLY IF NEEDED] Add snapshot-like payload tests when they are stable, intentional, and easier to review than deeply procedural assertions.

## 12. Documentation and schema updates

- [MUST] Update docs and examples in the same work block when contracts change.
- [MUST] Update generated schemas or contract source files when the repository uses them.
- [MUST] Document auth requirements, request shape, response shape, errors, side effects, and consumer notes for public or shared endpoints.
- [MUST] Load `AGENTS.documentation.md` when public docs or folder docs are affected.

## 13. Anti-patterns

- [MUST NOT] Treat persistence shape as the public contract by default.
- [MUST NOT] Change nullability silently.
- [MUST NOT] Change field semantics under the same name without a clear contract decision.
- [MUST NOT] Scatter API shape knowledge across many consumers.
- [MUST NOT] Hide breaking changes behind vague release wording.
- [MUST NOT] Return inconsistent error payloads for similar failures.
- [MUST NOT] Keep route handlers or API clients as mixed transport and business-rule modules.
