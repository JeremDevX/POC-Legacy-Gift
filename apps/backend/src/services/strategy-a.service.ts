import type {
  CheckInPolicy,
  EventLog,
  Gift,
  TrustedContact,
} from "../domain/entities.js";
import { appendDomainEvent } from "../domain/event-log.js";
import {
  applyGiftTransition,
  isTerminalStatus,
} from "../domain/gift-state-machine.js";
import type { GiftStore } from "../store/gift-store.js";
import {
  calculateEscalationEligibleAt,
  calculateNextCheckInDueAt,
  shouldMarkGiftOverdue,
  shouldStartQuorum,
} from "./strategy-a-scheduling.service.js";
export { recordTrustedContactResponse } from "./strategy-a-quorum.service.js";
export type {
  StrategyAWorkflowResult,
  TrustedContactResponseInput,
} from "./strategy-a-quorum.service.js";

export type StrategyAGiftSeed = {
  id: string;
  ownerId: string;
  createdAt: string;
  checkInPolicy: CheckInPolicy;
  trustedContacts: ReadonlyArray<{
    id: string;
    displayName: string;
  }>;
};

type StrategyAWorkflowResult = {
  changed: boolean;
  gift: Gift;
  eventLog: EventLog;
};

export function createStrategyAGiftRecord(
  seed: StrategyAGiftSeed,
): StrategyAWorkflowResult {
  const gift: Gift = {
    id: seed.id,
    ownerId: seed.ownerId,
    strategy: "strategy-a",
    status: "monitoring",
    trustedContacts: seed.trustedContacts.map((contact) => ({
      ...contact,
      giftId: seed.id,
      decision: "pending",
    })),
    checkInPolicy: { ...seed.checkInPolicy },
    lastCheckInAt: seed.createdAt,
    nextCheckInDueAt: calculateNextCheckInDueAt({
      checkedInAt: seed.createdAt,
      policy: seed.checkInPolicy,
    }),
  };

  return {
    changed: true,
    gift,
    eventLog: {
      giftId: seed.id,
      entries: [],
    },
  };
}

export function recordCheckIn(
  store: GiftStore,
  input: {
    giftId: string;
    at: string;
  },
): StrategyAWorkflowResult {
  const record = getStrategyARecord(store, input.giftId);
  const { gift } = record;

  if (isTerminalStatus(gift.status)) {
    return record;
  }

  const transition = applyGiftTransition(gift.status, {
    type: "record-check-in",
    at: input.at,
    source: "user",
    reasonCode:
      gift.status === "monitoring" ? "check-in-reported" : "check-in-recovered",
    reason:
      gift.status === "monitoring"
        ? "The user completed the scheduled check-in."
        : "The user checked in before the escalation resolved and monitoring resumed.",
    detail:
      gift.status === "monitoring"
        ? undefined
        : {
            recoveredFrom: gift.status,
          },
  });

  if (!transition.ok) {
    throw new Error(transition.reason);
  }

  const updatedGift: Gift = {
    ...gift,
    status: transition.nextStatus,
    trustedContacts: resetTrustedContacts(gift.trustedContacts),
    lastCheckInAt: input.at,
    nextCheckInDueAt: calculateNextCheckInDueAt({
      checkedInAt: input.at,
      policy: gift.checkInPolicy as CheckInPolicy,
    }),
    escalationStartedAt: undefined,
    triggerAttempt: undefined,
  };

  const updatedLog = appendDomainEvent(record.eventLog, transition.event);

  return toWorkflowResult(
    store.saveRecord({
      gift: updatedGift,
      eventLog: updatedLog,
    }),
    true,
  );
}

export function workerTick(
  store: GiftStore,
  input: {
    at: string;
  },
): StrategyAWorkflowResult[] {
  const updatedRecords: StrategyAWorkflowResult[] = [];

  for (const gift of store.listStrategyAGifts()) {
    if (isTerminalStatus(gift.status)) {
      continue;
    }

    let changed = false;
    let record = getStrategyARecord(store, gift.id);

    if (shouldMarkGiftOverdue({ gift: record.gift, now: input.at })) {
      record = markCheckInOverdue(store, {
        giftId: record.gift.id,
        at: input.at,
      });
      changed = true;
    }

    if (shouldStartQuorum({ gift: record.gift, now: input.at })) {
      record = startTrustedContactQuorum(store, {
        giftId: record.gift.id,
        at: input.at,
      });
      changed = true;
    }

    if (changed) {
      updatedRecords.push(record);
    }
  }

  return updatedRecords;
}

function markCheckInOverdue(
  store: GiftStore,
  input: {
    giftId: string;
    at: string;
  },
): StrategyAWorkflowResult {
  const record = getStrategyARecord(store, input.giftId);
  const gift = record.gift;
  const policy = gift.checkInPolicy as CheckInPolicy;
  const escalationEligibleAt = calculateEscalationEligibleAt({
    dueAt: gift.nextCheckInDueAt as string,
    policy,
  });
  const transition = applyGiftTransition(gift.status, {
    type: "mark-check-in-overdue",
    at: input.at,
    source: "worker",
    reason:
      "The scheduled check-in deadline was reached. A reminder was emitted and the grace window started.",
    detail: {
      dueAt: gift.nextCheckInDueAt as string,
      escalationEligibleAt,
    },
  });

  if (!transition.ok) {
    throw new Error(transition.reason);
  }

  return toWorkflowResult(
    store.saveRecord({
      gift: {
        ...gift,
        status: transition.nextStatus,
      },
      eventLog: appendDomainEvent(record.eventLog, transition.event),
    }),
    true,
  );
}

function startTrustedContactQuorum(
  store: GiftStore,
  input: {
    giftId: string;
    at: string;
  },
): StrategyAWorkflowResult {
  const record = getStrategyARecord(store, input.giftId);
  const gift = record.gift;
  const transition = applyGiftTransition(gift.status, {
    type: "start-quorum",
    at: input.at,
    source: "worker",
    reason:
      "The grace window elapsed without a check-in. Trusted-contact quorum started.",
    detail: {
      approvals: 0,
      rejections: 0,
      pending: gift.trustedContacts.length,
      totalContacts: gift.trustedContacts.length,
      requiredApprovals: (gift.checkInPolicy as CheckInPolicy).quorumRequired,
      quorumRequired: (gift.checkInPolicy as CheckInPolicy).quorumRequired,
    },
  });

  if (!transition.ok) {
    throw new Error(transition.reason);
  }

  return toWorkflowResult(
    store.saveRecord({
      gift: {
        ...gift,
        status: transition.nextStatus,
        escalationStartedAt: input.at,
        triggerAttempt: {
          id: `strategy-a-${gift.id}-${input.at}`,
          giftId: gift.id,
          strategy: "strategy-a",
          startedAt: input.at,
        },
      },
      eventLog: appendDomainEvent(record.eventLog, transition.event),
    }),
    true,
  );
}

function getStrategyARecord(
  store: GiftStore,
  giftId: string,
): StrategyAWorkflowResult {
  const record = store.getRecord(giftId);

  if (!record) {
    throw new Error(`Gift ${giftId} does not exist.`);
  }

  if (record.gift.strategy !== "strategy-a") {
    throw new Error(`Gift ${giftId} does not use strategy A.`);
  }

  return toWorkflowResult(record, false);
}

function resetTrustedContacts(
  trustedContacts: TrustedContact[],
): TrustedContact[] {
  return trustedContacts.map((contact) => ({
    ...contact,
    decision: "pending",
    respondedAt: undefined,
  }));
}

function toWorkflowResult(
  record: {
    gift: Gift;
    eventLog: EventLog;
  },
  changed: boolean,
): StrategyAWorkflowResult {
  return {
    changed,
    gift: record.gift,
    eventLog: record.eventLog,
  };
}
