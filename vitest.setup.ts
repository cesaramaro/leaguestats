import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ImgHTMLAttributes } from "react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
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
