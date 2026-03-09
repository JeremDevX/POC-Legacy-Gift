# Pages

## Role
Compose route- or page-level UI flows from lower-level state and components.

## Responsibilities
- Own page composition.
- Keep page files thin enough to hand off detailed rendering and state modules.

## Structure
- `ScenarioRunnerPage.tsx`: Single-page simulation shell that wires launcher, controls, comparator, and journal panels.

## Entry points
- `ScenarioRunnerPage.tsx`

## Dependencies
- `../components`
- `../state`
