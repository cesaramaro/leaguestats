import { beforeEach, describe, expect, it, vi } from "vitest";
import { getChampionKeys, getVersion } from "./data";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

describe("Data Dragon data", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  it("reads the newest patch", async () => {
    fetchMock.mockResolvedValue(json(["16.23.1", "16.22.1"]));
    await expect(getVersion()).resolves.toBe("16.23.1");
  });

  it("fails clearly when the patch list is missing or empty", async () => {
    fetchMock.mockResolvedValue(json({}, 503));
    await expect(getVersion()).rejects.toThrow("Data Dragon versions: 503");
    fetchMock.mockResolvedValue(json([]));
    await expect(getVersion()).rejects.toThrow("no versions");
  });

  it("maps champion IDs to the keys used in image paths", async () => {
    fetchMock.mockResolvedValue(
      json({ data: { Ahri: { id: "Ahri", key: "103" }, MonkeyKing: { id: "MonkeyKing", key: "62" } } }),
    );
    const keys = await getChampionKeys("16.23.1");
    expect(keys.get(62)).toBe("MonkeyKing");
    expect(keys.get(103)).toBe("Ahri");
  });

  it("fails clearly when champion data is missing", async () => {
    fetchMock.mockResolvedValue(json({}, 404));
    await expect(getChampionKeys("0.0.0")).rejects.toThrow("Data Dragon champions: 404");
  });
});
