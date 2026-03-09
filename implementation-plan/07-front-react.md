# Phase 07 - Front React (Page unique)

## Role
Build a utility-first single page that executes scenarios and makes strategy differences immediately visible.

## Context imported from Phase 06
- Endpoint list: `GET /api/simulation/state`, `GET /api/simulation/events`, `POST /api/simulation/reset`, `POST /api/simulation/seed`, `POST /api/simulation/tick`, `POST /api/simulation/check-in`, `POST /api/simulation/trusted-contact-response`, `POST /api/simulation/provider-check`, `POST /api/simulation/provider-mode`
- DTO contracts: state payload exposes `activeScenario`, `availableScenarios`, `defaultProviderMode`, `gifts[]`, and `providerModes`; event payload exposes flattened chronological `events[]`; all mutation endpoints return refreshed `state`
- Error code mapping: `validation-error` -> malformed payload or unsupported enum value, `gift-not-found`/`contact-not-found` -> stale selection, `invalid-action` -> action not allowed for current strategy/state, `internal-error` -> fallback unexpected failure
- Log shape and ordering: `events[]` is flattened across gifts and sorted by `at`, then `giftId`, then per-gift `sequence`; each event includes `giftId`, `strategy`, `type`, `source`, `status`, optional `reasonCode`, optional `reason`, and optional `detail`

## Inputs required
- `06-api-express.md`
- Frontend folder structure from phase 02

## Expected outputs
- Single-page React app with scenario list, current state panel, event journal, strategy comparator, reset and worker buttons.
- Resilient loading/error/empty states.

## Detailed action plan with DoD

### Action P7-A1 - Build API client adapter
What to do:
- Implement typed API module for each endpoint.
- Keep transport mapping isolated from components.

Expected artifacts:
- `src/api/*` client files.

DoD:
- [ ] Components never craft raw fetch payloads directly.
- [ ] DTO parsing is centralized.
- [ ] API errors are normalized for UI consumption.

### Action P7-A2 - Build page state orchestration
What to do:
- Create single page container handling data fetch and actions.
- Keep local state minimal and explicit.

Expected artifacts:
- `src/pages/...` container.

DoD:
- [ ] State authority is clear (no duplicated state truths).
- [ ] Action pending states are visible.
- [ ] Reload/reset flows are deterministic.

### Action P7-A3 - Build scenario launcher panel
What to do:
- Add list of 7 scenarios with clear labels.
- Trigger seed endpoint and refresh state/logs.

Expected artifacts:
- Scenario panel component.

DoD:
- [ ] All 7 scenarios are visible and callable.
- [ ] Active scenario is identifiable.
- [ ] Failed launch shows actionable error text.

### Action P7-A4 - Build current state and comparison panel
What to do:
- Display current status, decision source, and comparison metrics.
- Show strategy A vs B summary rows.

Expected artifacts:
- State panel and comparison component.

DoD:
- [ ] Comparison is readable without extra navigation.
- [ ] External dependency indicators for strategy B are explicit.
- [ ] Decision executability timing is visible.

### Action P7-A5 - Build event journal panel
What to do:
- Render chronological events with timestamp, source, reason.
- Keep long logs scrollable and readable.

Expected artifacts:
- Event log component.

DoD:
- [ ] Events are sorted reliably.
- [ ] Source and reason are visible per event.
- [ ] Empty state and loading state are explicit.

### Action P7-A6 - Add global action controls
What to do:
- Add reset button.
- Add manual worker tick button.

Expected artifacts:
- Action controls component.

DoD:
- [ ] Buttons show pending/disabled state during requests.
- [ ] Success/failure feedback is visible.
- [ ] Controls update state/log panels correctly.

### Action P7-A7 - Validate responsive and accessibility baseline
What to do:
- Ensure desktop/mobile usability.
- Verify semantic HTML and keyboard access.

Expected artifacts:
- Small UI checklist in frontend README.

DoD:
- [ ] No horizontal overflow on mobile baseline.
- [ ] Focus states visible and keyboard-usable.
- [ ] Status meaning is not color-only.

## Exit criteria for Phase 07
- [ ] UI can execute and observe complete simulation flows.
- [ ] UI states (loading/empty/error/success/disabled) are covered.
- [ ] Global tracker updated for phase 07.

## Contexte à reporter vers le fichier suivant (Phase 08)
Copy these points into `08-scenarios-obligatoires.md` status section once known:
- Final scenario launcher IDs and labels.
- UI rendering constraints and known display limits.
- Any API/UI mismatch discovered and resolved.
- Comparator metrics actually shown in the interface.

## Next file
Continue with `08-scenarios-obligatoires.md`.
