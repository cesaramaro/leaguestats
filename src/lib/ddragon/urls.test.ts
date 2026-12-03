import { describe, expect, it } from "vitest";
import { championIcon, championSplash, itemIcon, profileIcon, runeStyleIcon } from "./urls";

const CDN = "https://ddragon.leagueoflegends.com/cdn";

describe("Data Dragon URLs", () => {
  it("builds versioned icon paths", () => {
    expect(championIcon("16.23.1", "MonkeyKing")).toBe(`${CDN}/16.23.1/img/champion/MonkeyKing.png`);
    expect(profileIcon("16.23.1", 4568)).toBe(`${CDN}/16.23.1/img/profileicon/4568.png`);
    expect(itemIcon("16.23.1", 3165)).toBe(`${CDN}/16.23.1/img/item/3165.png`);
  });

  it("builds unversioned splash and rune paths", () => {
    expect(championSplash("Ahri")).toBe(`${CDN}/img/champion/splash/Ahri_0.jpg`);
    expect(championSplash("Soraka", 37)).toBe(`${CDN}/img/champion/splash/Soraka_37.jpg`);
    expect(runeStyleIcon(8100)).toBe(`${CDN}/img/perk-images/Styles/7200_Domination.png`);
    expect(runeStyleIcon(1)).toBeUndefined();
  });
});
