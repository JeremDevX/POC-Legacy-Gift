import type { HealthResponseDto } from "@legacygift/shared";

export type BackendHealth = HealthResponseDto;

export async function checkBackendHealth(): Promise<BackendHealth> {
  const response = await fetch("/api/health");

  if (!response.ok) {
    throw new Error(`Health endpoint returned HTTP ${response.status}`);
  }

  const payload = (await response.json()) as BackendHealth;
  return payload;
}
