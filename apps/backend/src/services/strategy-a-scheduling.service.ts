import type { CheckInPolicy, Gift } from "../domain/entities.js";
import {
  isCheckInOverdue,
  type TimeValue,
} from "../domain/gift-state-machine.js";

const ONE_HOUR_IN_MS = 60 * 60 * 1000;
const ONE_DAY_IN_MS = 24 * ONE_HOUR_IN_MS;

export function calculateNextCheckInDueAt(input: {
  checkedInAt: TimeValue;
  policy: CheckInPolicy;
}): string {
  return new Date(
    toTimestamp(input.checkedInAt) + input.policy.intervalDays * ONE_DAY_IN_MS,
  ).toISOString();
}

export function calculateEscalationEligibleAt(input: {
  dueAt: TimeValue;
  policy: CheckInPolicy;
}): string {
  return new Date(
    toTimestamp(input.dueAt) + input.policy.gracePeriodHours * ONE_HOUR_IN_MS,
  ).toISOString();
}

export function shouldMarkGiftOverdue(input: {
  gift: Gift;
  now: TimeValue;
}): boolean {
  if (
    input.gift.strategy !== "strategy-a" ||
    input.gift.status !== "monitoring" ||
    !input.gift.checkInPolicy ||
    !input.gift.nextCheckInDueAt
  ) {
    return false;
  }

  return isCheckInOverdue({
    dueAt: input.gift.nextCheckInDueAt,
    now: input.now,
  });
}

export function shouldStartQuorum(input: {
  gift: Gift;
  now: TimeValue;
}): boolean {
  if (
    input.gift.strategy !== "strategy-a" ||
    input.gift.status !== "check-in-overdue" ||
    !input.gift.checkInPolicy ||
    !input.gift.nextCheckInDueAt
  ) {
    return false;
  }

  const escalationEligibleAt = calculateEscalationEligibleAt({
    dueAt: input.gift.nextCheckInDueAt,
    policy: input.gift.checkInPolicy,
  });

  return toTimestamp(input.now) >= toTimestamp(escalationEligibleAt);
}

function toTimestamp(value: TimeValue): number {
  return value instanceof Date ? value.getTime() : new Date(value).getTime();
}
