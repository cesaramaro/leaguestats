import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ImgHTMLAttributes } from "react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
  // Recent searches live in localStorage: one test's must never leak into the next.
  if (typeof window !== "undefined") {
    localStorage.clear();
  }
});

// The Riot client is server-only; in tests it runs with fetch mocked.
vi.mock("server-only", () => ({}));

// next/image needs Next's image loader; a plain <img> is enough for unit tests.
vi.mock("next/image", () => ({
  default: ({
    src,
    alt,
    fill: _fill,
    priority: _priority,
    preload: _preload,
    ...rest
  }: Omit<ImgHTMLAttributes<HTMLImageElement>, "src"> & {
    src: string | { src: string };
    fill?: boolean;
    priority?: boolean;
    preload?: boolean;
  }) => createElement("img", { ...rest, alt, src: typeof src === "string" ? src : src.src }),
}));

/**
 * jsdom has no IntersectionObserver. This one never fires on its own; a test calls
 * `intersect(entry)` to say where the observed element is.
 */
class TestIntersectionObserver {
  static last: TestIntersectionObserver | undefined;
  constructor(readonly callback: IntersectionObserverCallback) {
    TestIntersectionObserver.last = this;
  }
  observe() {
    // Nothing moves in jsdom; tests call intersect().
  }
  unobserve() {
    // As above.
  }
  takeRecords() {
    return [];
  }
  disconnect() {
    // As above.
  }
  intersect(entry: Partial<IntersectionObserverEntry>) {
    this.callback([entry as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}
// Assigned, not stubbed: the config unstubs globals after every test.
globalThis.IntersectionObserver = TestIntersectionObserver as unknown as typeof IntersectionObserver;
