import { describe, expect, it } from "vitest";

import {
  applyGiftTransition,
  evaluateTrustedContactQuorum,
  isCheckInOverdue,
  isTerminalStatus,
} from "../../src/domain/gift-state-machine.js";

describe("applyGiftTransition", () => {
  it("marks a monitoring gift as overdue when the worker reaches the deadline", () => {
    expect(
      applyGiftTransition("monitoring", {
        type: "mark-check-in-overdue",
        at: "2026-03-09T19:40:00.000Z",
        source: "worker",
        reason: "The scheduled check-in deadline was reached.",
      }),
    ).toEqual({
      ok: true,
      changed: true,
      previousStatus: "monitoring",
      nextStatus: "check-in-overdue",
      event: {
        at: "2026-03-09T19:40:00.000Z",
        type: "check-in-overdue",
        source: "worker",
        status: "check-in-overdue",
        reasonCode: "deadline-reached",
        reason: "The scheduled check-in deadline was reached.",
        detail: undefined,
      },
    });
  });

  it("returns to monitoring when the user checks in during escalation", () => {
    expect(
      applyGiftTransition("quorum-pending", {
        type: "record-check-in",
        at: "2026-03-09T19:42:00.000Z",
        source: "user",
        reasonCode: "check-in-recovered",
        reason: "The user checked in before the quorum resolved.",
      }),
    ).toEqual({
      ok: true,
      changed: true,
      previousStatus: "quorum-pending",
      nextStatus: "monitoring",
      event: {
        at: "2026-03-09T19:42:00.000Z",
        type: "check-in-reported",
        source: "user",
        status: "monitoring",
        reasonCode: "check-in-recovered",
        reason: "The user checked in before the quorum resolved.",
        detail: undefined,
      },
    });
  });

  it("allows the provider retry path after an unavailable response", () => {
    expect(
      applyGiftTransition("provider-unavailable", {
        type: "mark-provider-pending",
        at: "2026-03-09T19:45:00.000Z",
        source: "system",
        reason: "The provider request is retried.",
      }),
    ).toEqual({
      ok: true,
      changed: true,
      previousStatus: "provider-unavailable",
      nextStatus: "provider-pending",
      event: {
        at: "2026-03-09T19:45:00.000Z",
        type: "provider-check-requested",
        source: "system",
        status: "provider-pending",
        reasonCode: "provider-requested",
        reason: "The provider request is retried.",
        detail: undefined,
      },
    });
  });

  it("rejects invalid transitions before the strategy layer runs", () => {
    expect(
      applyGiftTransition("monitoring", {
        type: "start-quorum",
        at: "2026-03-09T19:41:00.000Z",
        source: "worker",
      }),
    ).toEqual({
      ok: false,
      code: "invalid-transition",
      reason: "Transition start-quorum is not allowed from monitoring.",
      previousStatus: "monitoring",
      attemptedTransition: "start-quorum",
    });
  });

  it("treats blocked and triggered gifts as terminal", () => {
    expect(
      applyGiftTransition("triggered", {
        type: "block-gift",
        at: "2026-03-09T19:46:00.000Z",
        source: "system",
        reasonCode: "gift-blocked",
      }),
    ).toEqual({
      ok: false,
      code: "terminal-status",
      reason: "Cannot apply block-gift from terminal status triggered.",
      previousStatus: "triggered",
      attemptedTransition: "block-gift",
    });
  });
});

describe("evaluateTrustedContactQuorum", () => {
  it("stays pending before the threshold is reached", () => {
    expect(
      evaluateTrustedContactQuorum({
        approvals: 1,
        rejections: 0,
        totalContacts: 2,
        requiredApprovals: 2,
      }),
    ).toEqual({
      outcome: "pending",
      reasonCode: "quorum-pending",
      reason: "Trusted-contact quorum is still pending with 1/2 approvals.",
    });
  });

  it("reaches quorum at the exact threshold", () => {
    expect(
      evaluateTrustedContactQuorum({
        approvals: 2,
        rejections: 0,
        totalContacts: 2,
        requiredApprovals: 2,
      }),
    ).toEqual({
      outcome: "reached",
      reasonCode: "quorum-reached",
      reason: "Trusted-contact quorum reached with 2/2 approvals.",
    });
  });

  it("blocks the path once the remaining contacts cannot satisfy the threshold", () => {
    expect(
      evaluateTrustedContactQuorum({
        approvals: 0,
        rejections: 1,
        totalContacts: 2,
        requiredApprovals: 2,
      }),
    ).toEqual({
      outcome: "unreachable",
      reasonCode: "quorum-unreachable",
      reason:
        "Trusted-contact quorum is unreachable with 0 approvals and 1 pending responses.",
    });
  });
});

describe("isCheckInOverdue", () => {
  it("treats the exact deadline as overdue", () => {
    expect(
      isCheckInOverdue({
        dueAt: "2026-03-09T19:50:00.000Z",
        now: "2026-03-09T19:50:00.000Z",
      }),
    ).toBe(true);
  });

  it("keeps the gift active before the deadline", () => {
    expect(
      isCheckInOverdue({
        dueAt: "2026-03-09T19:50:00.000Z",
        now: "2026-03-09T19:49:59.999Z",
      }),
    ).toBe(false);
  });
});

describe("isTerminalStatus", () => {
  it("flags only blocked and triggered as terminal", () => {
    expect(isTerminalStatus("monitoring")).toBe(false);
    expect(isTerminalStatus("blocked")).toBe(true);
    expect(isTerminalStatus("triggered")).toBe(true);
  });
});
