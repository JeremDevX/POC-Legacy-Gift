import { afterEach, describe, expect, it, vi } from "vitest";

import {
  fetchSimulationState,
  readSimulationSnapshot,
  resetSimulation,
  type SimulationApiError,
} from "./simulation";

describe("simulation api client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads the simulation snapshot from state and events endpoints", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            activeScenario: null,
            availableScenarios: [
              {
                description: "Living user checks in before the deadline.",
                expectedEndStatus: "monitoring",
                expectedKeyObservations: [
                  "The gift stays in monitoring with the owner as the latest decision source.",
                ],
                expectedReplaySignals: [
                  "Reset returns the store to zero gifts and zero active scenario.",
                ],
                id: "scenario-01",
                label: "On-time check-in",
                strategy: "strategy-a",
              },
            ],
            defaultProviderMode: "confirmed_signal",
            gifts: [],
            providerModes: {},
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ events: [] }), {
          status: 200,
          headers: { "content-type": "application/json" },
        }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(readSimulationSnapshot()).resolves.toEqual({
      state: {
        activeScenario: null,
        availableScenarios: [
          {
            description: "Living user checks in before the deadline.",
            expectedEndStatus: "monitoring",
            expectedKeyObservations: [
              "The gift stays in monitoring with the owner as the latest decision source.",
            ],
            expectedReplaySignals: [
              "Reset returns the store to zero gifts and zero active scenario.",
            ],
            id: "scenario-01",
            label: "On-time check-in",
            strategy: "strategy-a",
          },
        ],
        defaultProviderMode: "confirmed_signal",
        gifts: [],
        providerModes: {},
      },
      events: [],
    });
    expect(fetchMock).toHaveBeenNthCalledWith(1, "/api/simulation/state", {
      headers: { "content-type": "application/json" },
    });
    expect(fetchMock).toHaveBeenNthCalledWith(2, "/api/simulation/events", {
      headers: { "content-type": "application/json" },
    });
  });

  it("normalizes typed API errors for mutation endpoints", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          error: {
            code: "invalid-action",
            message: "Gift gift-a-03 is already blocked.",
            details: { giftId: "gift-a-03", status: "blocked" },
          },
        }),
        {
          status: 409,
          headers: { "content-type": "application/json" },
        },
      ),
    );

    vi.stubGlobal("fetch", fetchMock);

    await expect(resetSimulation()).rejects.toMatchObject({
      code: "invalid-action",
      details: { giftId: "gift-a-03", status: "blocked" },
      message: "Gift gift-a-03 is already blocked.",
      status: 409,
    } satisfies SimulationApiError);
  });

  it("normalizes network failures", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));

    await expect(fetchSimulationState()).rejects.toMatchObject({
      code: "network-error",
      message: "offline",
    } satisfies Partial<SimulationApiError>);
  });
});
