# Routes

## Role
Define backend route groups and attach controllers to URL paths.

## Responsibilities
- Group related endpoints under stable prefixes.
- Keep routing declarations thin and declarative.

## Structure
- `health.route.ts`: Health endpoint wiring.

## Entry points
- `health.route.ts`

## Contracts
- Routes delegate request handling to controllers and do not hold domain logic.

## Dependencies
- `express`
- `../controllers`
