import type { HealthResponseDto } from "@legacygift/shared";

export function buildHealthPayload(): HealthResponseDto {
  return {
    status: "ok",
    source: "backend",
  };
}
