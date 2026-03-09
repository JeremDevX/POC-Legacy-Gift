import { describe, expect, it } from "vitest";

import {
  appendDomainEvent,
  createDomainEventEntry,
} from "../../src/domain/event-log.js";

describe("createDomainEventEntry", () => {
  it("keeps shared log fields explicit", () => {
    expect(
      createDomainEventEntry({
        at: "2026-03-09T19:30:00.000Z",
        type: "quorum-response-recorded",
        source: "trusted-contact",
        status: "quorum-pending",
        reasonCode: "quorum-pending",
        reason: "One contact approved and one contact is still pending.",
        detail: {
          approvals: 1,
          pending: 1,
        },
      }),
    ).toEqual({
      at: "2026-03-09T19:30:00.000Z",
      type: "quorum-response-recorded",
      source: "trusted-contact",
      status: "quorum-pending",
      reasonCode: "quorum-pending",
      reason: "One contact approved and one contact is still pending.",
      detail: {
        approvals: 1,
        pending: 1,
      },
    });
  });
});

describe("appendDomainEvent", () => {
  it("returns entries sorted by timestamp", () => {
    const updatedLog = appendDomainEvent(
      {
        giftId: "gift-1",
        entries: [
          {
            at: "2026-03-09T19:32:00.000Z",
            type: "gift-blocked",
            source: "system",
            status: "blocked",
            reasonCode: "gift-blocked",
            reason: "Scenario blocked.",
          },
        ],
      },
      {
        at: "2026-03-09T19:31:00.000Z",
        type: "check-in-overdue",
        source: "worker",
        status: "check-in-overdue",
        reasonCode: "deadline-reached",
        reason: "The check-in deadline was reached.",
      },
    );

    expect(updatedLog.entries.map((entry) => entry.at)).toEqual([
      "2026-03-09T19:31:00.000Z",
      "2026-03-09T19:32:00.000Z",
    ]);
  });
});
