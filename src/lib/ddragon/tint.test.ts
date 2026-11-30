// @vitest-environment node
import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getChampionTint } from "./tint";

vi.mock("next/cache", () => ({ unstable_cache: (fn: () => unknown) => fn }));

/** A JPEG that is mostly dark grey with a band of saturated red, like a splash with a red cape. */
async function splash(): Promise<Buffer> {
  const red = await sharp({ create: { width: 40, height: 38, channels: 3, background: "#c81e32" } })
    .png()
    .toBuffer();
  return sharp({ create: { width: 128, height: 76, channels: 3, background: "#28282c" } })
    .composite([{ input: red, left: 0, top: 0 }])
    .jpeg({ quality: 95 })
    .toBuffer();
}

describe("getChampionTint", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockReset();
  });

  it("samples the splash's most saturated region and turns it into the tint", async () => {
    fetchMock.mockResolvedValue(new Response(new Uint8Array(await splash())));
    const tint = await getChampionTint("Ahri", "16.23.1");
    expect(fetchMock.mock.lastCall?.[0]).toBe("https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_0.jpg");
    const sampled = Number.parseInt(tint.sampled.slice(1, 3), 16);
    expect(sampled).toBeGreaterThan(150); // red, not the grey average
    expect(tint.champ).toMatch(/^#[\da-f]{6}$/);
    expect(tint.accent).toMatch(/^#[\da-f]{6}$/);
    expect(tint.champ).not.toBe(tint.accent);
  });

  it("reads the splash from the mock when the end-to-end tests set one", async () => {
    vi.stubEnv("DDRAGON_ORIGIN", "http://127.0.0.1:4010");
    fetchMock.mockResolvedValue(new Response(new Uint8Array(await splash())));
    await getChampionTint("MonkeyKing", "16.23.1");
    expect(fetchMock.mock.lastCall?.[0]).toBe("http://127.0.0.1:4010/cdn/img/champion/splash/MonkeyKing_0.jpg");
  });

  it("throws when the splash can't be downloaded, so the failure isn't cached", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 404 }));
    await expect(getChampionTint("Nobody", "16.23.1")).rejects.toThrow("Data Dragon splash for Nobody: 404");
  });
});
