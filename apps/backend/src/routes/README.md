# Routes

## Role
Define backend route groups and attach controllers to URL paths.

## Responsibilities
- Group related endpoints under stable prefixes.
- Keep routing declarations thin and declarative.

## Structure
- `health.route.ts`: Health endpoint wiring.
- `simulation.route.ts`: Simulation endpoint wiring for reset, seed, actions, and reads.

## Entry points
- `health.route.ts`
- `simulation.route.ts`

## Contracts
- Routes delegate request handling to controllers and do not hold domain logic.

## Dependencies
- `express`
- `../controllers`
