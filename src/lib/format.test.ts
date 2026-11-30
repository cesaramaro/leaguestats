import { describe, expect, it } from "vitest";
import { compact, kdaRatio, winRate } from "./format";

describe("compact", () => {
  it("reads numbers the way players do", () => {
    expect(compact(950)).toBe("950");
    expect(compact(14_820)).toBe("14.8k");
    expect(compact(186_400)).toBe("186k");
    expect(compact(1_240_000)).toBe("1.2M");
  });

  it("moves up a step where rounding would spill over", () => {
    expect(compact(99_949)).toBe("99.9k");
    expect(compact(99_950)).toBe("100k");
    expect(compact(999_499)).toBe("999k");
    expect(compact(999_500)).toBe("1.0M");
  });
});

describe("kdaRatio and winRate", () => {
  it("handles no deaths and no games", () => {
    expect(kdaRatio(5, 0, 3)).toBe("Perfect");
    expect(kdaRatio(5, 2, 3)).toBe("4.0");
    expect(winRate(0, 0)).toBe(0);
    expect(winRate(3, 1)).toBe(75);
  });
});
