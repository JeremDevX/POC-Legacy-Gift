# Adapters

## Role
Wrap infrastructure-specific integrations behind explicit interfaces.

## Responsibilities
- Isolate mock civil-status provider behavior.
- Keep transport and domain layers independent from provider details.

## Structure
- `civil-status-provider.ts`: Strategy B provider contract, modes, and result shape.
- `mock-civil-status-provider.ts`: Deterministic mock provider with configurable uncertainty and delay modes.

## Entry points
- `civil-status-provider.ts`
- `mock-civil-status-provider.ts`

## Dependencies
- `../domain`
- `@legacygift/shared`

## Notes
- Mock modes are `unavailable`, `timeout`, `no_match`, `ambiguous_match`, `delayed_signal`, `confirmed_signal`, and `inconsistent_signal`.
