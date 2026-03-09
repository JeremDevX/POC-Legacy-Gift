import type {
  CivilStatusProviderMode,
  RecordCheckInRequestDto,
  RecordTrustedContactResponseRequestDto,
  SeedScenarioRequestDto,
  SetProviderModeRequestDto,
  WorkerTickRequestDto,
  RunProviderCheckRequestDto,
} from "@legacygift/shared";

import { HttpError } from "../controllers/http-error.js";

const PROVIDER_MODES: readonly CivilStatusProviderMode[] = [
  "unavailable",
  "timeout",
  "no_match",
  "ambiguous_match",
  "delayed_signal",
  "confirmed_signal",
  "inconsistent_signal",
];

const SCENARIO_IDS = [
  "scenario-01",
  "scenario-02",
  "scenario-03",
  "scenario-04",
  "scenario-05",
  "scenario-06",
  "scenario-07",
] as const;

export function parseSeedScenarioBody(body: unknown): SeedScenarioRequestDto {
  const value = expectObject(body, ["scenarioId"]);

  return {
    scenarioId: readEnum(value.scenarioId, SCENARIO_IDS, "scenarioId"),
  };
}

export function parseWorkerTickBody(body: unknown): WorkerTickRequestDto {
  const value = expectObject(body, ["at"]);

  return {
    at: readIsoTimestamp(value.at, "at"),
  };
}

export function parseCheckInBody(body: unknown): RecordCheckInRequestDto {
  const value = expectObject(body, ["giftId", "at"]);

  return {
    giftId: readNonEmptyString(value.giftId, "giftId"),
    at: readIsoTimestamp(value.at, "at"),
  };
}

export function parseTrustedContactResponseBody(
  body: unknown,
): RecordTrustedContactResponseRequestDto {
  const value = expectObject(body, ["giftId", "contactId", "decision", "at"]);

  return {
    giftId: readNonEmptyString(value.giftId, "giftId"),
    contactId: readNonEmptyString(value.contactId, "contactId"),
    decision: readEnum(value.decision, ["approved", "rejected"], "decision"),
    at: readIsoTimestamp(value.at, "at"),
  };
}

export function parseProviderCheckBody(
  body: unknown,
): RunProviderCheckRequestDto {
  const value = expectObject(body, ["giftId", "at"]);

  return {
    giftId: readNonEmptyString(value.giftId, "giftId"),
    at: readIsoTimestamp(value.at, "at"),
  };
}

export function parseProviderModeBody(
  body: unknown,
): SetProviderModeRequestDto {
  const value = expectObject(body, ["giftId", "mode"], ["giftId"]);

  return {
    giftId:
      value.giftId === undefined
        ? undefined
        : readNonEmptyString(value.giftId, "giftId"),
    mode: readEnum(value.mode, PROVIDER_MODES, "mode"),
  };
}

function expectObject(
  value: unknown,
  allowedKeys: readonly string[],
  optionalKeys: readonly string[] = [],
): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw validationError("Request body must be a JSON object.");
  }

  const payload = value as Record<string, unknown>;
  const keySet = new Set([...allowedKeys, ...optionalKeys]);

  for (const key of Object.keys(payload)) {
    if (!keySet.has(key)) {
      throw validationError(`Unknown field ${key}.`, {
        field: key,
      });
    }
  }

  for (const key of allowedKeys) {
    if (!(key in payload)) {
      throw validationError(`Missing required field ${key}.`, {
        field: key,
      });
    }
  }

  return payload;
}

function readEnum<const T extends string>(
  value: unknown,
  allowedValues: readonly T[],
  field: string,
): T {
  if (typeof value !== "string" || !allowedValues.includes(value as T)) {
    throw validationError(
      `Field ${field} must be one of: ${allowedValues.join(", ")}.`,
      {
        field,
      },
    );
  }

  return value as T;
}

function readIsoTimestamp(value: unknown, field: string): string {
  const stringValue = readNonEmptyString(value, field);

  if (Number.isNaN(Date.parse(stringValue))) {
    throw validationError(`Field ${field} must be a valid ISO timestamp.`, {
      field,
    });
  }

  return stringValue;
}

function readNonEmptyString(value: unknown, field: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw validationError(`Field ${field} must be a non-empty string.`, {
      field,
    });
  }

  return value;
}

function validationError(
  message: string,
  details?: Record<string, boolean | null | number | string>,
) {
  return new HttpError(400, "validation-error", message, details);
}
