# AGENTS.frontend.md - React Frontend Guide

## 1. Role

`AGENTS.md` must also be loaded.

This guide defines frontend rules for React applications. It covers route structure, component boundaries, data flow, mutations, state, accessibility, performance, and testing.

## 2. Typical guide combinations

- React page, component, layout, modal, form, table, or route work:
  - `AGENTS.md` + `AGENTS.frontend.md`
- Visual or interaction-heavy work:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.ui.md`
- Frontend work that changes business rules:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.domain.md`
- Frontend work that changes API client behavior or request/response contracts:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.api.md`
- Frontend work that changes public behavior or feature-folder documentation:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.documentation.md`

## 3. Frontend goals

- [MUST] Deliver fast, resilient, accessible UX.
- [MUST] Minimize unnecessary client-side complexity and runtime state.
- [MUST] Keep route, component, transport, and state boundaries clear.
- [MUST] Handle auth and sensitive data safely.
- [MUST] Keep data flow predictable and route structure maintainable.

## 4. Frontend design principles

- [MUST] Apply SRP at component, hook, query, and module level.
- [MUST] Apply KISS: prefer straightforward component trees and explicit props.
- [MUST] Apply YAGNI: do not introduce global state, abstractions, or indirection without a current need.
- [MUST] Keep presentational concerns separate from orchestration when that improves clarity.
- [MUST] Preserve existing UX behavior outside the requested scope.
- [MUST] Avoid breaking route contracts, prop expectations, and user-visible flows without an explicit contract decision.

## 5. Application structure and routing conventions

- [MUST] Use the repository routing system as the source of truth.
- [MUST] Follow existing codebase routing conventions first.
- [MUST] Keep route-local code colocated.
- [MUST] Extract shared code only after repeated real reuse.
- [MUST] Keep route wrappers focused on shared structure and route orchestration.
- [MUST] Keep loading and error handling as local as practical to the route or feature.
- [MUST] Distinguish local extraction from shared abstraction.
- [MUST] Avoid putting route orchestration, presentational subtrees, form schemas, API mapping, and browser interaction logic into one file by default.
- [SHOULD] Use route-local modules such as:
  - `components/`
  - `hooks.ts`
  - `queries.ts`
  - `mutations.ts`
  - `schemas.ts`
  - `constants.ts`
  - route-local helpers

## 6. Component boundaries and responsibility split

- [MUST] Keep components focused.
- [MUST] Separate presentational rendering from non-trivial state orchestration when that split improves scanning or testing.
- [MUST] Keep browser-only logic contained.
- [MUST] Extract an interactive island early when one component accumulates handlers, effects, browser APIs, and unrelated rendering branches.
- [MUST] Pass explicit props, not ambient hidden behavior.
- [MUST] Keep props narrow where that improves testability and reuse.
- [SHOULD] Keep components pure relative to their inputs.
- [MUST] Avoid effect-driven derived state.
- [MUST] Prefer composition over inheritance-like wrapper nesting.

## 7. Data fetching and read paths

- [MUST] Use the repository’s standard data fetching approach.
- [MUST] Prefer dedicated query modules or route loaders over ad hoc fetch calls spread across components.
- [MUST] Avoid route-level or page-level `useEffect` data fetching unless the runtime requirement makes it necessary.
- [MUST] Keep transport mapping in API client code, not in presentational components.
- [MUST] Define explicit loading, empty, error, and not-found states for non-trivial reads.
- [MUST] Keep query keys, cache keys, and invalidation rules explicit when a query library is used.
- [SHOULD] Normalize repeated read flows behind a local hook or query module only after repeated real reuse.

## 8. Caching and request lifecycle

- [MUST] Make caching behavior explicit.
- [MUST] Choose the simplest request lifecycle that matches the feature.
- [MUST] Avoid stale-data ambiguity in user-visible flows.
- [MUST] Pair mutations with explicit cache invalidation or refetch behavior when cached reads exist.
- [MUST] Keep optimistic updates narrow and reversible.
- [ONLY IF NEEDED] Add manual cache layers when the existing frontend or data library cannot express the needed behavior clearly.

## 9. Mutations, forms, and client/server validation

- [MUST] Keep form state local unless multiple distant consumers need it.
- [MUST] Validate at the browser for UX and at the server for correctness.
- [MUST] Treat client validation as assistive, not authoritative.
- [MUST] Surface field errors and form-level errors clearly.
- [MUST] Show visible pending state for submissions.
- [MUST] Prevent double-submit when the action is not idempotent.
- [MUST] Keep request payload mapping out of presentational fields when the mapping is non-trivial.
- [SHOULD] Keep schemas or field contracts close to the form feature.

## 10. API client boundaries

- [MUST] Keep frontend API modules as transport adapters.
- [MUST] Keep business rules out of frontend API modules.
- [MUST] Map backend payloads to frontend-facing shapes explicitly when the backend shape is not UI-safe.
- [MUST] Keep authentication tokens, secrets, and privileged headers out of browser-exposed code unless the application architecture explicitly requires them.
- [MUST] Load `AGENTS.api.md` when request or response shape changes.

## 11. State management

- [MUST] Choose the simplest state strategy that fits the scope.
- [MUST] Use local component state first.
- [MUST] Use URL state for shareable, navigable, or reload-stable state.
- [MUST] Use global state only when multiple distant consumers truly share live state.
- [MUST] Keep server data out of ad hoc global stores when a query library or loader already owns it.
- [MUST] Avoid duplicating the same state in more than one authority.
- [MUST] Avoid sync effects that keep multiple authorities manually aligned.

## 12. Accessibility and resilient UX

- [MUST] Use semantic HTML first.
- [MUST] Keep keyboard navigation intact.
- [MUST] Preserve visible focus.
- [MUST] Provide accessible names for icon-only actions.
- [MUST] Connect labels, helper text, and errors to form controls.
- [MUST] Ensure error states remain understandable without color alone.
- [MUST] Handle long text, small screens, loading delays, and empty data gracefully.
- [MUST] Preserve usable interaction even when JavaScript timing or network timing varies.

## 13. Performance practices

- [MUST] Keep bundle growth under control.
- [MUST] Avoid unnecessary client-side dependencies.
- [MUST] Avoid expensive recomputation in hot render paths.
- [MUST] Memoize only when profiling or repeated renders justify it.
- [MUST] Split heavy feature code by route or feature boundary when supported by the codebase.
- [MUST] Avoid rendering large collections without pagination, virtualization, or a bounded dataset strategy.
- [SHOULD] Measure before adding complex performance machinery.

## 14. Testing expectations

- [MUST] Test visible behavior, not internal implementation details.
- [MUST] Cover nominal, edge, and error states for changed frontend behavior.
- [MUST] Test form errors, loading states, disabled states, and success paths when relevant.
- [MUST] Test route and API client boundaries when contract-sensitive behavior changes.
- [SHOULD] Keep component tests small and focused.
- [ONLY IF NEEDED] Add hook-level or utility-level tests when behavior cannot be covered clearly through higher-level tests.

## 15. Security and observability

- [MUST] Never expose secrets in browser code, source maps, logs, or client-visible payloads.
- [MUST] Treat every browser-visible field as public.
- [MUST] Avoid trusting client-calculated authorization decisions.
- [MUST] Keep auth, permission, and sensitive derivation checks on the backend.
- [MUST] Log or instrument non-trivial failures through the repository’s standard observability path when one exists.
- [MUST] Avoid logging sensitive payloads.

## 16. Anti-patterns

- [MUST NOT] Fetch primary route data through scattered `useEffect` calls by default.
- [MUST NOT] Mix route orchestration, API transport mapping, form schemas, and presentation into one large component.
- [MUST NOT] Create global state for route-local state.
- [MUST NOT] Duplicate server data into multiple client authorities without a clear reason.
- [MUST NOT] Hide important states such as loading, empty, or failed requests.
- [MUST NOT] Rely on color alone for meaning.
- [MUST NOT] Expose auth or privileged logic through browser-only checks.
- [MUST NOT] Append to an already large component when a small local module would isolate the concern cleanly.
