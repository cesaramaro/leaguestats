import { describe, expect, it } from "vitest";
import { timeAgo } from "./time-ago";

const ended = Date.UTC(2026, 10, 30, 10, 0, 0);
const after = (ms: number) => timeAgo(ended, ended + ms);

describe("timeAgo", () => {
  it("counts minutes in the first hour", () => {
    expect(after(5 * 60_000)).toBe("5 mins ago");
    expect(after(0)).toBe("0 mins ago");
    expect(after(90_000)).toBe("1 min ago");
  });

  it("rounds to the nearest hour", () => {
    expect(after(60 * 60_000 + 45 * 60_000)).toBe("2 hours ago");
    expect(after(60 * 60_000 + 10 * 60_000)).toBe("1 hour ago");
    expect(after(30 * 60_000 + 60 * 60_000)).toBe("1 hour ago");
  });

  it("says days after 24 hours", () => {
    expect(after(26 * 3_600_000)).toBe("1 day ago");
    expect(after(72 * 3_600_000)).toBe("3 days ago");
  });

  it("says a day, not 24 hours, when the hours round up to 24", () => {
    expect(after(23 * 3_600_000 + 45 * 60_000)).toBe("1 day ago");
    expect(after(23 * 3_600_000 + 15 * 60_000)).toBe("23 hours ago");
  });

  it("never goes negative when the clocks disagree", () => {
    expect(timeAgo(ended, ended - 60_000)).toBe("0 mins ago");
  });
});
