# Domain

## Role
Contain backend-owned domain entities, state transitions, and denial semantics.

## Responsibilities
- Implement the state machine used by both strategies.
- Keep business rules isolated from Express and storage details.

## Structure
- Phase 03 fills this folder with the state model and transition modules.

## Entry points
- Future phase 03 domain modules.

## Dependencies
- `@legacygift/shared`

## Notes
- Keep one authoritative home per business rule.
