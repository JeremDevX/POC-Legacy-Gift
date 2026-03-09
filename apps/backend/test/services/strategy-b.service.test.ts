import { describe, expect, it } from "vitest";

import { createMockCivilStatusProvider } from "../../src/adapters/mock-civil-status-provider.js";
import type { CivilStatusProviderMode } from "../../src/adapters/civil-status-provider.js";
import {
  createStrategyBGiftRecord,
  runStrategyBProviderCheck,
} from "../../src/services/strategy-b.service.js";
import { createInMemoryGiftStore } from "../../src/store/gift-store.js";

const BASE_SEED = {
  id: "gift-b-01",
  ownerId: "user-01",
  createdAt: "2026-03-09T08:00:00.000Z",
};

describe("strategy B workflow", () => {
  it("maps unavailable mode to provider-unavailable with explicit dependency evidence", () => {
    const result = runMode("unavailable");

    expect(result.gift.status).toBe("provider-unavailable");
    expect(result.providerResult?.reasonCode).toBe("provider-unavailable");
    expect(result.eventLog.entries.map((entry) => entry.type)).toEqual([
      "provider-check-requested",
      "provider-result-received",
      "provider-unavailable",
    ]);
    expect(result.comparison).toEqual({
      strategy: "strategy-b",
      stepCount: 3,
      blockingCount: 2,
      externalDependencyCount: 3,
      pendingDecisionCount: 1,
      latestDecisionSource: "civil-provider",
      latestReasonCode: "provider-unavailable",
    });
  });

  it("maps timeout mode to provider-unavailable while preserving the timeout reason", () => {
    const result = runMode("timeout");

    expect(result.gift.status).toBe("provider-unavailable");
    expect(result.gift.triggerAttempt?.finalStatus).toBe(
      "provider-unavailable",
    );
    expect(result.gift.triggerAttempt?.reasonCode).toBe("provider-timeout");
    expect(result.eventLog.entries.at(-1)).toMatchObject({
      type: "provider-unavailable",
      reasonCode: "provider-timeout",
      source: "civil-provider",
      status: "provider-unavailable",
    });
  });

  it("maps no_match mode to a blocked outcome with an explicit uncertainty reason", () => {
    const result = runMode("no_match");

    expect(result.gift.status).toBe("blocked");
    expect(result.gift.triggerAttempt?.reasonCode).toBe("provider-no-match");
    expect(result.eventLog.entries.at(-1)).toMatchObject({
      type: "gift-blocked",
      reasonCode: "provider-no-match",
      status: "blocked",
    });
  });

  it("maps ambiguous_match mode to a blocked outcome with traceable ambiguity evidence", () => {
    const result = runMode("ambiguous_match");

    expect(result.gift.status).toBe("blocked");
    expect(result.providerResult?.uncertainty).toContain("partially match");
    expect(result.eventLog.entries.at(-2)).toMatchObject({
      type: "provider-result-received",
      reasonCode: "provider-ambiguous",
      status: "provider-pending",
    });
    expect(result.eventLog.entries.at(-1)).toMatchObject({
      type: "gift-blocked",
      reasonCode: "provider-ambiguous",
    });
  });

  it("keeps delayed_signal mode pending and measurable without swallowing the provider delay", () => {
    const result = runMode("delayed_signal");

    expect(result.gift.status).toBe("provider-pending");
    expect(result.gift.triggerAttempt?.resolvedAt).toBeUndefined();
    expect(result.gift.civilStatusSignal).toMatchObject({
      mode: "delayed_signal",
      outcome: "pending",
      reasonCode: "provider-pending",
      responseDelayMs: 86400000,
    });
    expect(result.eventLog.entries).toHaveLength(2);
    expect(result.eventLog.entries.at(-1)).toMatchObject({
      type: "provider-result-received",
      reasonCode: "provider-pending",
      status: "provider-pending",
    });
    expect(result.comparison.pendingDecisionCount).toBe(1);
  });

  it("maps confirmed_signal mode to a triggered outcome without bypassing provider logs", () => {
    const result = runMode("confirmed_signal");

    expect(result.gift.status).toBe("triggered");
    expect(result.gift.triggerAttempt).toEqual({
      id: "strategy-b-gift-b-01-2026-03-10T08:00:00.000Z",
      giftId: "gift-b-01",
      strategy: "strategy-b",
      startedAt: "2026-03-10T08:00:00.000Z",
      resolvedAt: "2026-03-10T08:02:00.000Z",
      finalStatus: "triggered",
      reasonCode: "provider-confirmed",
    });
    expect(result.eventLog.entries.slice(-2)).toEqual([
      expect.objectContaining({
        type: "provider-result-received",
        reasonCode: "provider-confirmed",
        status: "provider-pending",
        source: "civil-provider",
      }),
      expect.objectContaining({
        type: "gift-triggered",
        reasonCode: "provider-confirmed",
        status: "triggered",
        source: "civil-provider",
      }),
    ]);
  });

  it("maps inconsistent_signal mode to a blocked outcome with inconsistent evidence preserved", () => {
    const result = runMode("inconsistent_signal");

    expect(result.gift.status).toBe("blocked");
    expect(result.gift.civilStatusSignal).toMatchObject({
      mode: "inconsistent_signal",
      outcome: "inconsistent",
      reasonCode: "provider-inconsistent",
      reliability: "low",
    });
    expect(result.eventLog.entries.at(-1)).toMatchObject({
      type: "gift-blocked",
      reasonCode: "provider-inconsistent",
      source: "civil-provider",
    });
  });
});

function runMode(mode: CivilStatusProviderMode) {
  const initialRecord = createStrategyBGiftRecord(BASE_SEED);
  const store = createInMemoryGiftStore([
    {
      gift: initialRecord.gift,
      eventLog: initialRecord.eventLog,
    },
  ]);
  const provider = createMockCivilStatusProvider({
    defaultMode: mode,
  });

  return runStrategyBProviderCheck(store, provider, {
    giftId: BASE_SEED.id,
    at: "2026-03-10T08:00:00.000Z",
  });
}
