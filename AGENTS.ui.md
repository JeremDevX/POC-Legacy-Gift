# AGENTS.ui.md - UI Quality, Consistency, and Interaction Guide

## 1. Role

`AGENTS.md` must also be loaded.

This guide defines UI quality rules for React-based interfaces: design consistency, state coverage, form behavior, responsiveness, accessibility, copy, review, and testing.

## 2. Typical guide combinations

- React page, component, modal, form, table, or interaction work:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.ui.md`
- UI work that reflects business workflow or permissions:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.ui.md` + `AGENTS.domain.md`
- UI work that changes API-driven state, payload shape, or transport behavior:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.ui.md` + `AGENTS.api.md`
- UI work that changes public docs or feature-folder docs:
  - `AGENTS.md` + `AGENTS.frontend.md` + `AGENTS.ui.md` + `AGENTS.documentation.md`

## 3. UI goals

- [MUST] Preserve a consistent visual language.
- [MUST] Keep interaction patterns and states clear.
- [MUST] Preserve accessibility by default.
- [MUST] Keep layouts usable at real responsive sizes.
- [MUST] Reflect domain meaning accurately in the interface.

## 4. Design system first

- [MUST] Reuse the design system, component library, tokens, and patterns already present in the repository.
- [MUST] Avoid one-off styling by default.
- [MUST] Keep spacing, typography, iconography, and interaction primitives consistent.
- [MUST] Extend the existing system before inventing a parallel one.
- [ONLY IF NEEDED] Introduce a new visual primitive when an existing one cannot express the requirement clearly.

## 5. Layout and hierarchy

- [MUST] Make the primary action obvious.
- [MUST] Keep information hierarchy clear.
- [MUST] Group related controls and content together.
- [MUST] Preserve scanability at common screen sizes.
- [MUST] Keep destructive or high-risk actions visually distinct.
- [MUST] Avoid dense layouts that hide critical state or action meaning.

## 6. Required UI states

- [MUST] Define loading, empty, error, disabled, and success states for non-trivial flows.
- [MUST] Make pending actions visible.
- [MUST] Keep not-found or unavailable states explicit when relevant.
- [MUST] Ensure state transitions are understandable to the user.
- [MUST] Avoid blank areas that hide whether data is missing, loading, or failed.

## 7. Forms and action design

- [MUST] Use clear labels.
- [MUST] Provide helper text when the action or field meaning is not obvious.
- [MUST] Place validation and error feedback close to the relevant field or action.
- [MUST] Keep submit, cancel, destructive, and secondary actions distinguishable.
- [MUST] Show visible pending state for async actions.
- [MUST] Prevent ambiguous double-action outcomes.
- [MUST] Keep confirmation steps proportional to the risk.

## 8. Lists, tables, and detail views

- [MUST] Keep row actions and bulk actions understandable.
- [MUST] Keep sorting, filtering, and selection behavior explicit.
- [MUST] Handle empty collections clearly.
- [MUST] Handle long text, truncation, and overflow deliberately.
- [MUST] Keep important columns or fields visible without requiring guesswork.
- [MUST] Ensure detail views expose the important status, actions, and metadata first.

## 9. Responsive behavior

- [MUST] Design for real widths, not only desktop screenshots.
- [MUST] Keep interactions usable on smaller screens.
- [MUST] Prevent horizontal overflow unless the content type truly requires it.
- [MUST] Adapt dense tables, action bars, and filters deliberately for narrower layouts.
- [MUST] Preserve readable spacing and touch targets where relevant.
- [SHOULD] Test at the breakpoints already used by the codebase.

## 10. Accessibility

- [MUST] Use semantic HTML before ARIA.
- [MUST] Preserve keyboard navigation.
- [MUST] Preserve visible focus indicators.
- [MUST] Avoid color-only meaning.
- [MUST] Provide accessible labels for icon-only actions.
- [MUST] Ensure modals, menus, and popovers manage focus correctly.
- [MUST] Keep screen-reader names aligned with visible intent.
- [MUST] Keep disabled and unavailable states understandable.

## 11. Microcopy and terminology

- [MUST] Keep wording aligned with domain terminology.
- [MUST] Use direct, neutral, task-oriented copy.
- [MUST] Keep labels and action text unambiguous.
- [MUST] Avoid internal implementation terms in user-facing copy.
- [MUST] Load `AGENTS.domain.md` when business wording affects meaning or workflow.

## 12. Review and testing expectations

- [MUST] Review the UI at realistic sizes and state combinations.
- [MUST] Test visible states and interaction outcomes for changed behavior.
- [MUST] Test keyboard and focus behavior for custom interactions.
- [MUST] Verify error states, pending states, and empty states.
- [SHOULD] Keep UI tests behavior-focused rather than style-implementation-focused.
- [ONLY IF NEEDED] Add visual regression coverage when the repository already uses it or when layout risk is high.

## 13. Anti-patterns

- [MUST NOT] Create one-off styles when a local extension of the design system would work.
- [MUST NOT] Hide important actions among secondary controls.
- [MUST NOT] Omit loading, empty, or failure states for data-driven UI.
- [MUST NOT] Rely on color alone for meaning.
- [MUST NOT] Use icon-only actions without accessible labels.
- [MUST NOT] Leave overflow, truncation, or narrow-screen behavior accidental.
- [MUST NOT] Use user-facing wording that conflicts with domain meaning.
- [MUST NOT] Grow one component into a visual state dump when states could be split into focused local pieces.
