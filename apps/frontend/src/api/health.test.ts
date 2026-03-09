import { afterEach, describe, expect, it, vi } from "vitest";

import { checkBackendHealth } from "./health";

describe("checkBackendHealth", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("returns parsed backend health payload", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ status: "ok", source: "backend" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    vi.stubGlobal("fetch", mockFetch);

    await expect(checkBackendHealth()).resolves.toEqual({
      status: "ok",
      source: "backend",
    });
    expect(mockFetch).toHaveBeenCalledWith("/api/health");
  });

  it("throws on non-2xx response", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 503 }));

    vi.stubGlobal("fetch", mockFetch);

    await expect(checkBackendHealth()).rejects.toThrow(
      "Health endpoint returned HTTP 503",
    );
  });
});
