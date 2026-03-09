import { appendDomainEvent } from "../domain/event-log.js";
import type {
  CheckInPolicy,
  EventLog,
  Gift,
  TrustedContact,
} from "../domain/entities.js";
import {
  applyGiftTransition,
  evaluateTrustedContactQuorum,
} from "../domain/gift-state-machine.js";
import type { GiftStore } from "../store/gift-store.js";

export type StrategyAWorkflowResult = {
  changed: boolean;
  gift: Gift;
  eventLog: EventLog;
};

export type TrustedContactResponseInput = {
  giftId: string;
  contactId: string;
  decision: "approved" | "rejected";
  at: string;
};

export function recordTrustedContactResponse(
  store: GiftStore,
  input: TrustedContactResponseInput,
): StrategyAWorkflowResult {
  const record = getStrategyARecord(store, input.giftId);

  if (record.gift.status !== "quorum-pending") {
    return record;
  }

  const trustedContact = record.gift.trustedContacts.find(
    (contact) => contact.id === input.contactId,
  );

  if (!trustedContact) {
    throw new Error(
      `Trusted contact ${input.contactId} does not exist for gift ${input.giftId}.`,
    );
  }

  if (trustedContact.decision !== "pending") {
    if (trustedContact.decision === input.decision) {
      return record;
    }

    throw new Error(
      `Trusted contact ${input.contactId} already responded with ${trustedContact.decision}.`,
    );
  }

  const trustedContacts = record.gift.trustedContacts.map((contact) =>
    contact.id === input.contactId
      ? {
          ...contact,
          decision: input.decision,
          respondedAt: input.at,
        }
      : contact,
  );

  const updatedRecord = {
    gift: {
      ...record.gift,
      trustedContacts,
    },
    eventLog: appendDomainEvent(record.eventLog, {
      at: input.at,
      type: "quorum-response-recorded",
      source: "trusted-contact",
      status: "quorum-pending",
      reasonCode: "quorum-pending",
      reason: `Trusted contact ${input.contactId} responded with ${input.decision}.`,
      detail: buildQuorumDetail(
        trustedContacts,
        record.gift.checkInPolicy as CheckInPolicy,
        {
          contactId: input.contactId,
          decision: input.decision,
        },
      ),
    }),
  };

  const savedRecord = toWorkflowResult(store.saveRecord(updatedRecord), true);
  const quorum = evaluateTrustedContactQuorum(
    summariseTrustedContactDecisions(
      trustedContacts,
      (savedRecord.gift.checkInPolicy as CheckInPolicy).quorumRequired,
    ),
  );

  if (quorum.outcome === "pending") {
    return savedRecord;
  }

  const transition =
    quorum.outcome === "reached"
      ? applyGiftTransition(savedRecord.gift.status, {
          type: "trigger-gift",
          at: input.at,
          source: "trusted-contact",
          reasonCode: quorum.reasonCode,
          reason: quorum.reason,
          detail: buildQuorumDetail(
            trustedContacts,
            savedRecord.gift.checkInPolicy as CheckInPolicy,
          ),
        })
      : applyGiftTransition(savedRecord.gift.status, {
          type: "block-gift",
          at: input.at,
          source: "trusted-contact",
          reasonCode: quorum.reasonCode,
          reason: quorum.reason,
          detail: buildQuorumDetail(
            trustedContacts,
            savedRecord.gift.checkInPolicy as CheckInPolicy,
          ),
        });

  if (!transition.ok) {
    throw new Error(transition.reason);
  }

  return toWorkflowResult(
    store.saveRecord({
      gift: finalizeTriggerAttempt(
        {
          ...savedRecord.gift,
          status: transition.nextStatus,
        },
        {
          at: input.at,
          finalStatus: transition.nextStatus,
          reasonCode: quorum.reasonCode,
        },
      ),
      eventLog: appendDomainEvent(savedRecord.eventLog, transition.event),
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

function summariseTrustedContactDecisions(
  trustedContacts: TrustedContact[],
  requiredApprovals: number,
) {
  const approvals = trustedContacts.filter(
    (contact) => contact.decision === "approved",
  ).length;
  const rejections = trustedContacts.filter(
    (contact) => contact.decision === "rejected",
  ).length;

  return {
    approvals,
    rejections,
    totalContacts: trustedContacts.length,
    requiredApprovals,
  };
}

function buildQuorumDetail(
  trustedContacts: TrustedContact[],
  policy: CheckInPolicy,
  extraDetail?: Record<string, string>,
) {
  const summary = summariseTrustedContactDecisions(
    trustedContacts,
    policy.quorumRequired,
  );

  return {
    ...summary,
    pending: trustedContacts.length - summary.approvals - summary.rejections,
    quorumRequired: policy.quorumRequired,
    ...extraDetail,
  };
}

function finalizeTriggerAttempt(
  gift: Gift,
  input: {
    at: string;
    finalStatus: Gift["status"];
    reasonCode: "quorum-reached" | "quorum-unreachable";
  },
): Gift {
  return {
    ...gift,
    triggerAttempt: {
      id: gift.triggerAttempt?.id ?? `strategy-a-${gift.id}-${input.at}`,
      giftId: gift.id,
      strategy: "strategy-a",
      startedAt: gift.triggerAttempt?.startedAt ?? input.at,
      resolvedAt: input.at,
      finalStatus: input.finalStatus,
      reasonCode: input.reasonCode,
    },
  };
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
