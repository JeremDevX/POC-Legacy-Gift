import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

import { ScenarioVerificationPanel } from "./ScenarioVerificationPanel";

describe("ScenarioVerificationPanel", () => {
  it("renders the expected verification criteria for the active scenario", () => {
    const markup = renderToStaticMarkup(
      <ScenarioVerificationPanel
        activeScenario={{
          description: "Living user checks in before the deadline.",
          expectedEndStatus: "monitoring",
          expectedKeyObservations: [
            "The gift stays in monitoring with the owner as the latest decision source.",
            "No quorum or delivery event appears in the journal.",
          ],
          expectedReplaySignals: [
            "Reset returns the store to zero gifts and zero active scenario.",
          ],
          id: "scenario-01",
          label: "On-time check-in",
        }}
      />,
    );

    expect(markup).toContain("Scenario verification");
    expect(markup).toContain("On-time check-in");
    expect(markup).toContain("Expected observations");
    expect(markup).toContain("Replay checks");
    expect(markup).toContain("monitoring");
  });

  it("renders the empty state when no scenario is active", () => {
    const markup = renderToStaticMarkup(
      <ScenarioVerificationPanel activeScenario={null} />,
    );

    expect(markup).toContain("Launch one of the seven scenarios");
  });
});
