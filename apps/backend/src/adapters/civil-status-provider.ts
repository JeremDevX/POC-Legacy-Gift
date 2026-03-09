import type {
  CivilStatusProviderMode,
  CivilStatusProviderOutcome,
  CivilStatusProviderReliability,
  DomainReasonCode,
} from "@legacygift/shared";

export type CivilStatusProviderSubject = {
  giftId: string;
  ownerId: string;
};

export type CivilStatusProviderQuery = {
  subject: CivilStatusProviderSubject;
  requestedAt: string;
};

export type CivilStatusProviderResult = {
  provider: string;
  mode: CivilStatusProviderMode;
  outcome: CivilStatusProviderOutcome;
  observedAt: string;
  reasonCode:
    | "provider-pending"
    | "provider-confirmed"
    | "provider-timeout"
    | "provider-unavailable"
    | "provider-ambiguous"
    | "provider-no-match"
    | "provider-inconsistent";
  reliability: CivilStatusProviderReliability;
  responseDelayMs: number;
  latencyMs: number;
  summary: string;
  uncertainty?: string;
};

export type CivilStatusProvider = {
  queryStatus(input: CivilStatusProviderQuery): CivilStatusProviderResult;
};

export function isProviderBlockingReason(
  reasonCode: DomainReasonCode | undefined,
): boolean {
  return (
    reasonCode === "provider-ambiguous" ||
    reasonCode === "provider-no-match" ||
    reasonCode === "provider-inconsistent" ||
    reasonCode === "provider-unavailable" ||
    reasonCode === "provider-timeout"
  );
}
