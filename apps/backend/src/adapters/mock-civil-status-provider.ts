import type {
  CivilStatusProvider,
  CivilStatusProviderQuery,
  CivilStatusProviderResult,
} from "./civil-status-provider.js";
import type { CivilStatusProviderMode } from "@legacygift/shared";

export type MockCivilStatusProviderOptions = {
  defaultMode: CivilStatusProviderMode;
  modesByGiftId?: Record<string, CivilStatusProviderMode>;
  providerName?: string;
};

export function createMockCivilStatusProvider(
  options: MockCivilStatusProviderOptions,
): CivilStatusProvider {
  return {
    queryStatus(input: CivilStatusProviderQuery): CivilStatusProviderResult {
      const mode =
        options.modesByGiftId?.[input.subject.giftId] ?? options.defaultMode;

      return buildResult({
        mode,
        requestedAt: input.requestedAt,
        provider: options.providerName ?? "mock-civil-registry",
      });
    },
  };
}

function buildResult(input: {
  mode: CivilStatusProviderMode;
  requestedAt: string;
  provider: string;
}): CivilStatusProviderResult {
  const latencyMs = getLatencyMs(input.mode);
  const observedAt = new Date(
    new Date(input.requestedAt).getTime() + latencyMs,
  ).toISOString();

  switch (input.mode) {
    case "unavailable":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "unavailable",
        observedAt,
        reasonCode: "provider-unavailable",
        reliability: "low",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider is temporarily unavailable and returned no registry decision.",
        uncertainty:
          "Registry maintenance window prevents any match verification.",
      };
    case "timeout":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "unavailable",
        observedAt,
        reasonCode: "provider-timeout",
        reliability: "low",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider request timed out before any civil-status result was returned.",
        uncertainty:
          "The provider did not answer within the expected response window.",
      };
    case "no_match":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "no-match",
        observedAt,
        reasonCode: "provider-no-match",
        reliability: "medium",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider found no matching death registration for the monitored user.",
        uncertainty:
          "Absence of a match is not proof of life and may reflect reporting lag.",
      };
    case "ambiguous_match":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "ambiguous",
        observedAt,
        reasonCode: "provider-ambiguous",
        reliability: "medium",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider returned multiple candidate records and could not disambiguate the subject.",
        uncertainty:
          "Several registry entries partially match the monitored identity.",
      };
    case "delayed_signal":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "pending",
        observedAt,
        reasonCode: "provider-pending",
        reliability: "medium",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider reports a delayed update window and no actionable civil-status signal yet.",
        uncertainty: "Recent registry updates remain pending publication.",
      };
    case "confirmed_signal":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "confirmed",
        observedAt,
        reasonCode: "provider-confirmed",
        reliability: "high",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider confirmed a matching civil-status signal consistent with the monitored user.",
      };
    case "inconsistent_signal":
      return {
        provider: input.provider,
        mode: input.mode,
        outcome: "inconsistent",
        observedAt,
        reasonCode: "provider-inconsistent",
        reliability: "low",
        responseDelayMs: latencyMs,
        latencyMs,
        summary:
          "The provider returned internally inconsistent registry fields and the signal cannot be trusted.",
        uncertainty:
          "Registry timestamps and identity fields disagree across returned records.",
      };
  }

  return assertNever(input.mode);
}

function getLatencyMs(mode: CivilStatusProviderMode): number {
  switch (mode) {
    case "confirmed_signal":
      return 2 * 60 * 1000;
    case "no_match":
      return 5 * 60 * 1000;
    case "ambiguous_match":
      return 8 * 60 * 1000;
    case "unavailable":
      return 15 * 60 * 1000;
    case "inconsistent_signal":
      return 20 * 60 * 1000;
    case "timeout":
      return 30 * 60 * 1000;
    case "delayed_signal":
      return 24 * 60 * 60 * 1000;
  }

  return assertNever(mode);
}

function assertNever(value: never): never {
  throw new Error(`Unsupported provider mode: ${value}`);
}
