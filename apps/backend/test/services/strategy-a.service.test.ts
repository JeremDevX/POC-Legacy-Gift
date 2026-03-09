import { describe, expect, it } from "vitest";

import {
  createStrategyAGiftRecord,
  recordCheckIn,
  recordTrustedContactResponse,
} from "../../src/services/strategy-a.service.js";
import { createInMemoryGiftStore } from "../../src/store/gift-store.js";
import { runStrategyAWorkerTick } from "../../src/worker/strategy-a-worker.js";

const BASE_SEED = {
  id: "gift-01",
  ownerId: "user-01",
  createdAt: "2026-03-09T08:00:00.000Z",
  checkInPolicy: {
    intervalDays: 1,
    gracePeriodHours: 12,
    quorumRequired: 2,
  },
  trustedContacts: [
    {
      id: "contact-01",
      displayName: "Alice",
    },
    {
      id: "contact-02",
      displayName: "Bob",
    },
  ],
};

describe("strategy A workflow", () => {
  it("keeps monitoring active for an on-time check-in and recalculates the next due date", () => {
    const store = createStore();

    expect(
      runStrategyAWorkerTick(store, {
        at: "2026-03-10T07:59:59.999Z",
      }).updatedGifts,
    ).toEqual([]);

    const result = recordCheckIn(store, {
      giftId: BASE_SEED.id,
      at: "2026-03-10T07:59:59.999Z",
    });

    expect(result.gift.status).toBe("monitoring");
    expect(result.gift.lastCheckInAt).toBe("2026-03-10T07:59:59.999Z");
    expect(result.gift.nextCheckInDueAt).toBe("2026-03-11T07:59:59.999Z");
    expect(result.gift.escalationStartedAt).toBeUndefined();
    expect(result.eventLog.entries).toEqual([
      {
        at: "2026-03-10T07:59:59.999Z",
        type: "check-in-reported",
        source: "user",
        status: "monitoring",
        reasonCode: "check-in-reported",
        reason: "The user completed the scheduled check-in.",
        detail: undefined,
      },
    ]);
  });

  it("marks the gift overdue, then recovers during the grace window without stale escalation state", () => {
    const store = createStore();

    expect(
      runStrategyAWorkerTick(store, {
        at: "2026-03-10T08:00:00.000Z",
      }).updatedGifts,
    ).toHaveLength(1);

    const overdueRecord = store.getRecord(BASE_SEED.id);

    expect(overdueRecord?.gift.status).toBe("check-in-overdue");
    expect(overdueRecord?.eventLog.entries).toHaveLength(1);

    const recovered = recordCheckIn(store, {
      giftId: BASE_SEED.id,
      at: "2026-03-10T10:00:00.000Z",
    });

    expect(recovered.gift.status).toBe("monitoring");
    expect(recovered.gift.escalationStartedAt).toBeUndefined();
    expect(recovered.gift.triggerAttempt).toBeUndefined();
    expect(
      recovered.gift.trustedContacts.map((contact) => contact.decision),
    ).toEqual(["pending", "pending"]);
    expect(recovered.eventLog.entries.at(-1)).toEqual({
      at: "2026-03-10T10:00:00.000Z",
      type: "check-in-reported",
      source: "user",
      status: "monitoring",
      reasonCode: "check-in-recovered",
      reason:
        "The user checked in before the escalation resolved and monitoring resumed.",
      detail: {
        recoveredFrom: "check-in-overdue",
      },
    });

    expect(
      runStrategyAWorkerTick(store, {
        at: "2026-03-10T10:00:00.000Z",
      }).updatedGifts,
    ).toEqual([]);
  });

  it("starts quorum after the grace window and triggers only when the quorum threshold is reached", () => {
    const store = createStore();

    runStrategyAWorkerTick(store, {
      at: "2026-03-10T20:00:00.000Z",
    });

    const quorumPending = store.getRecord(BASE_SEED.id);

    expect(quorumPending?.gift.status).toBe("quorum-pending");
    expect(quorumPending?.gift.escalationStartedAt).toBe(
      "2026-03-10T20:00:00.000Z",
    );
    expect(quorumPending?.eventLog.entries.map((entry) => entry.type)).toEqual([
      "check-in-overdue",
      "quorum-started",
    ]);

    const firstResponse = recordTrustedContactResponse(store, {
      giftId: BASE_SEED.id,
      contactId: "contact-01",
      decision: "approved",
      at: "2026-03-10T20:05:00.000Z",
    });

    expect(firstResponse.gift.status).toBe("quorum-pending");
    expect(firstResponse.eventLog.entries.at(-1)).toEqual({
      at: "2026-03-10T20:05:00.000Z",
      type: "quorum-response-recorded",
      source: "trusted-contact",
      status: "quorum-pending",
      reasonCode: "quorum-pending",
      reason: "Trusted contact contact-01 responded with approved.",
      detail: {
        approvals: 1,
        rejections: 0,
        totalContacts: 2,
        requiredApprovals: 2,
        pending: 1,
        quorumRequired: 2,
        contactId: "contact-01",
        decision: "approved",
      },
    });

    const delivered = recordTrustedContactResponse(store, {
      giftId: BASE_SEED.id,
      contactId: "contact-02",
      decision: "approved",
      at: "2026-03-10T20:06:00.000Z",
    });

    expect(delivered.gift.status).toBe("triggered");
    expect(delivered.gift.triggerAttempt).toEqual({
      id: "strategy-a-gift-01-2026-03-10T20:00:00.000Z",
      giftId: "gift-01",
      strategy: "strategy-a",
      startedAt: "2026-03-10T20:00:00.000Z",
      resolvedAt: "2026-03-10T20:06:00.000Z",
      finalStatus: "triggered",
      reasonCode: "quorum-reached",
    });
    expect(delivered.eventLog.entries.slice(-2)).toEqual([
      {
        at: "2026-03-10T20:06:00.000Z",
        type: "quorum-response-recorded",
        source: "trusted-contact",
        status: "quorum-pending",
        reasonCode: "quorum-pending",
        reason: "Trusted contact contact-02 responded with approved.",
        detail: {
          approvals: 2,
          rejections: 0,
          totalContacts: 2,
          requiredApprovals: 2,
          pending: 0,
          quorumRequired: 2,
          contactId: "contact-02",
          decision: "approved",
        },
      },
      {
        at: "2026-03-10T20:06:00.000Z",
        type: "gift-triggered",
        source: "trusted-contact",
        status: "triggered",
        reasonCode: "quorum-reached",
        reason: "Trusted-contact quorum reached with 2/2 approvals.",
        detail: {
          approvals: 2,
          rejections: 0,
          totalContacts: 2,
          requiredApprovals: 2,
          pending: 0,
          quorumRequired: 2,
        },
      },
    ]);
  });

  it("blocks as soon as quorum becomes unreachable and ignores repeated responses safely", () => {
    const store = createStore();

    runStrategyAWorkerTick(store, {
      at: "2026-03-10T20:00:00.000Z",
    });

    const blocked = recordTrustedContactResponse(store, {
      giftId: BASE_SEED.id,
      contactId: "contact-01",
      decision: "rejected",
      at: "2026-03-10T20:07:00.000Z",
    });

    expect(blocked.gift.status).toBe("blocked");
    expect(blocked.gift.triggerAttempt).toEqual({
      id: "strategy-a-gift-01-2026-03-10T20:00:00.000Z",
      giftId: "gift-01",
      strategy: "strategy-a",
      startedAt: "2026-03-10T20:00:00.000Z",
      resolvedAt: "2026-03-10T20:07:00.000Z",
      finalStatus: "blocked",
      reasonCode: "quorum-unreachable",
    });
    expect(blocked.eventLog.entries.at(-1)).toEqual({
      at: "2026-03-10T20:07:00.000Z",
      type: "gift-blocked",
      source: "trusted-contact",
      status: "blocked",
      reasonCode: "quorum-unreachable",
      reason:
        "Trusted-contact quorum is unreachable with 0 approvals and 1 pending responses.",
      detail: {
        approvals: 0,
        rejections: 1,
        totalContacts: 2,
        requiredApprovals: 2,
        pending: 1,
        quorumRequired: 2,
      },
    });

    const repeated = recordTrustedContactResponse(store, {
      giftId: BASE_SEED.id,
      contactId: "contact-01",
      decision: "rejected",
      at: "2026-03-10T20:08:00.000Z",
    });

    expect(repeated).toEqual({
      ...blocked,
      changed: false,
    });
  });

  it("keeps worker ticks idempotent and can advance from overdue to quorum within a single late tick", () => {
    const store = createStore({
      ...BASE_SEED,
      checkInPolicy: {
        intervalDays: 1,
        gracePeriodHours: 0,
        quorumRequired: 2,
      },
    });

    const tick = runStrategyAWorkerTick(store, {
      at: "2026-03-10T08:00:00.000Z",
    });

    expect(tick.updatedGifts).toHaveLength(1);
    expect(tick.updatedGifts[0]?.gift.status).toBe("quorum-pending");
    expect(
      tick.updatedGifts[0]?.eventLog.entries.map((entry) => entry.type),
    ).toEqual(["check-in-overdue", "quorum-started"]);

    expect(
      runStrategyAWorkerTick(store, {
        at: "2026-03-10T08:00:00.000Z",
      }).updatedGifts,
    ).toEqual([]);
  });
});

function createStore(seed = BASE_SEED) {
  const initialRecord = createStrategyAGiftRecord(seed);

  return createInMemoryGiftStore([
    {
      gift: initialRecord.gift,
      eventLog: initialRecord.eventLog,
    },
  ]);
}
