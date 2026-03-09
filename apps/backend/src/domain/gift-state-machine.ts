import type {
  DomainEventSource,
  DomainEventType,
  DomainReasonCode,
  EventLogDetails,
  EventLogEntryDto,
  GiftStatus,
} from "@legacygift/shared";

export type TimeValue = Date | string;

export type GiftTransitionType =
  | "record-check-in"
  | "mark-check-in-overdue"
  | "start-quorum"
  | "mark-provider-pending"
  | "mark-provider-unavailable"
  | "trigger-gift"
  | "block-gift";

type BaseTransition = {
  at: string;
  source: DomainEventSource;
  reason?: string;
  detail?: EventLogDetails;
};

export type GiftTransitionCommand =
  | (BaseTransition & {
      type: "record-check-in";
      reasonCode?: "check-in-reported" | "check-in-recovered";
    })
  | (BaseTransition & {
      type: "mark-check-in-overdue";
      reasonCode?: "deadline-reached";
    })
  | (BaseTransition & {
      type: "start-quorum";
      reasonCode?: "escalation-required";
    })
  | (BaseTransition & {
      type: "mark-provider-pending";
      reasonCode?: "provider-requested" | "provider-pending";
    })
  | (BaseTransition & {
      type: "mark-provider-unavailable";
      reasonCode?: "provider-unavailable" | "provider-timeout";
    })
  | (BaseTransition & {
      type: "trigger-gift";
      reasonCode: "provider-confirmed" | "quorum-reached";
    })
  | (BaseTransition & {
      type: "block-gift";
      reasonCode:
        | "gift-blocked"
        | "provider-ambiguous"
        | "provider-inconsistent"
        | "provider-no-match"
        | "quorum-unreachable";
    });

export type GiftTransitionSuccess = {
  ok: true;
  changed: boolean;
  previousStatus: GiftStatus;
  nextStatus: GiftStatus;
  event: EventLogEntryDto;
};

export type GiftTransitionDenied = {
  ok: false;
  code: DomainReasonCode;
  reason: string;
  previousStatus: GiftStatus;
  attemptedTransition: GiftTransitionType;
};

export type GiftTransitionResult = GiftTransitionSuccess | GiftTransitionDenied;

export type QuorumEvaluation =
  | {
      outcome: "pending";
      reasonCode: "quorum-pending";
      reason: string;
    }
  | {
      outcome: "reached";
      reasonCode: "quorum-reached";
      reason: string;
    }
  | {
      outcome: "unreachable";
      reasonCode: "quorum-unreachable";
      reason: string;
    };

const ALLOWED_TRANSITIONS: Record<GiftStatus, readonly GiftTransitionType[]> = {
  monitoring: [
    "record-check-in",
    "mark-check-in-overdue",
    "mark-provider-pending",
    "block-gift",
  ],
  "check-in-overdue": ["record-check-in", "start-quorum", "block-gift"],
  "quorum-pending": ["record-check-in", "trigger-gift", "block-gift"],
  "provider-pending": [
    "mark-provider-unavailable",
    "trigger-gift",
    "block-gift",
  ],
  "provider-unavailable": ["mark-provider-pending", "block-gift"],
  triggered: [],
  blocked: [],
};

const EVENT_BY_TRANSITION: Record<GiftTransitionType, DomainEventType> = {
  "record-check-in": "check-in-reported",
  "mark-check-in-overdue": "check-in-overdue",
  "start-quorum": "quorum-started",
  "mark-provider-pending": "provider-check-requested",
  "mark-provider-unavailable": "provider-unavailable",
  "trigger-gift": "gift-triggered",
  "block-gift": "gift-blocked",
};

const NEXT_STATUS_BY_TRANSITION: Record<GiftTransitionType, GiftStatus> = {
  "record-check-in": "monitoring",
  "mark-check-in-overdue": "check-in-overdue",
  "start-quorum": "quorum-pending",
  "mark-provider-pending": "provider-pending",
  "mark-provider-unavailable": "provider-unavailable",
  "trigger-gift": "triggered",
  "block-gift": "blocked",
};

const DEFAULT_REASON_BY_TRANSITION: Record<
  GiftTransitionType,
  DomainReasonCode
> = {
  "record-check-in": "check-in-reported",
  "mark-check-in-overdue": "deadline-reached",
  "start-quorum": "escalation-required",
  "mark-provider-pending": "provider-requested",
  "mark-provider-unavailable": "provider-unavailable",
  "trigger-gift": "quorum-reached",
  "block-gift": "gift-blocked",
};

export function applyGiftTransition(
  currentStatus: GiftStatus,
  transition: GiftTransitionCommand,
): GiftTransitionResult {
  if (isTerminalStatus(currentStatus)) {
    return {
      ok: false,
      code: "terminal-status",
      reason: `Cannot apply ${transition.type} from terminal status ${currentStatus}.`,
      previousStatus: currentStatus,
      attemptedTransition: transition.type,
    };
  }

  if (!ALLOWED_TRANSITIONS[currentStatus].includes(transition.type)) {
    return {
      ok: false,
      code: "invalid-transition",
      reason: `Transition ${transition.type} is not allowed from ${currentStatus}.`,
      previousStatus: currentStatus,
      attemptedTransition: transition.type,
    };
  }

  const nextStatus = NEXT_STATUS_BY_TRANSITION[transition.type];
  const reasonCode =
    transition.reasonCode ?? DEFAULT_REASON_BY_TRANSITION[transition.type];

  return {
    ok: true,
    changed: nextStatus !== currentStatus,
    previousStatus: currentStatus,
    nextStatus,
    event: {
      at: transition.at,
      type: EVENT_BY_TRANSITION[transition.type],
      source: transition.source,
      status: nextStatus,
      reasonCode,
      reason: transition.reason,
      detail: transition.detail,
    },
  };
}

export function evaluateTrustedContactQuorum(input: {
  approvals: number;
  rejections: number;
  totalContacts: number;
  requiredApprovals: number;
}): QuorumEvaluation {
  const pending = input.totalContacts - input.approvals - input.rejections;

  if (input.approvals >= input.requiredApprovals) {
    return {
      outcome: "reached",
      reasonCode: "quorum-reached",
      reason: `Trusted-contact quorum reached with ${input.approvals}/${input.totalContacts} approvals.`,
    };
  }

  if (input.approvals + pending < input.requiredApprovals) {
    return {
      outcome: "unreachable",
      reasonCode: "quorum-unreachable",
      reason: `Trusted-contact quorum is unreachable with ${input.approvals} approvals and ${pending} pending responses.`,
    };
  }

  return {
    outcome: "pending",
    reasonCode: "quorum-pending",
    reason: `Trusted-contact quorum is still pending with ${input.approvals}/${input.requiredApprovals} approvals.`,
  };
}

export function isCheckInOverdue(input: {
  dueAt: TimeValue;
  now: TimeValue;
}): boolean {
  return toTimestamp(input.now) >= toTimestamp(input.dueAt);
}

export function isTerminalStatus(status: GiftStatus): boolean {
  return status === "blocked" || status === "triggered";
}

function toTimestamp(value: TimeValue): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}
