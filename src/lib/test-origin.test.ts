import { describe, expect, it, vi } from "vitest";
import { testOrigin } from "./test-origin";

describe("testOrigin", () => {
  it("is unset by default", () => {
    vi.stubEnv("RIOT_API_ORIGIN", "");
    expect(testOrigin("RIOT_API_ORIGIN")).toBeUndefined();
  });

  it("accepts a local mock and drops a trailing slash", () => {
    vi.stubEnv("RIOT_API_ORIGIN", "http://127.0.0.1:4010/");
    expect(testOrigin("RIOT_API_ORIGIN")).toBe("http://127.0.0.1:4010");
    vi.stubEnv("DDRAGON_ORIGIN", "http://localhost:4010");
    expect(testOrigin("DDRAGON_ORIGIN")).toBe("http://localhost:4010");
  });

  it("refuses anything that isn't loopback, so the key can't leak", () => {
    vi.stubEnv("RIOT_API_ORIGIN", "https://example.com");
    expect(() => testOrigin("RIOT_API_ORIGIN")).toThrow("must point at a local mock");
  });
});
