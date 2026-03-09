# Components

## Role
Render focused presentational UI units.

## Responsibilities
- Display explicit UI states.
- Receive data through props instead of fetching it directly.

## Structure
- `ActionControls.tsx`: Reset/tick controls and feedback surface.
- `EventJournalPanel.tsx`: Scrollable chronological event feed.
- `ScenarioLauncherPanel.tsx`: Seven-scenario launcher and active scenario state.
- `ScenarioVerificationPanel.tsx`: Active-scenario expectation and replay checklist.
- `SimulationStatePanel.tsx`: Per-gift comparator cards and action surfaces.
- `StatusBadge.tsx`: Small non-color-only status badge primitive.

## Entry points
- `ActionControls.tsx`
- `EventJournalPanel.tsx`
- `ScenarioLauncherPanel.tsx`
- `ScenarioVerificationPanel.tsx`
- `SimulationStatePanel.tsx`
- `StatusBadge.tsx`

## Dependencies
- `../state`
