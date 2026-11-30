"use client";

import { useEffect, useState } from "react";

interface DominantColorState {
  data?: string;
  loading: boolean;
  error?: unknown;
}

/**
 * Average colour of an image, as hex. Replaces color-thief-react (unmaintained since 2022).
 * The image must be same-origin or served with CORS headers (Data Dragon sends them).
 */
export function useDominantColor(src?: string): DominantColorState {
  // Results are tagged with the image they came from, so a new `src` never shows the old colour.
  const [state, setState] = useState<DominantColorState & { src?: string }>({ loading: false });

  useEffect(() => {
    if (!src) {
      return;
    }
    let cancelled = false;
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 32;
        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) {
          throw new Error("Canvas 2D is not available");
        }
        ctx.drawImage(img, 0, 0, size, size);
        const px = ctx.getImageData(0, 0, size, size).data;
        let r = 0,
          g = 0,
          b = 0,
          n = 0;
        for (let i = 0; i < px.length; i += 4) {
          if ((px[i + 3] ?? 0) < 128) {
            continue;
          }
          r += px[i] ?? 0;
          g += px[i + 1] ?? 0;
          b += px[i + 2] ?? 0;
          n++;
        }
        const hex =
          "#" +
          [r, g, b]
            .map((c) =>
              Math.round(c / Math.max(n, 1))
                .toString(16)
                .padStart(2, "0"),
            )
            .join("");
        if (!cancelled) {
          setState({ src, data: hex, loading: false, error: undefined });
        }
      } catch (error) {
        if (!cancelled) {
          setState({ src, data: undefined, loading: false, error });
        }
      }
    };
    img.onerror = (error) => {
      if (!cancelled) {
        setState({ src, data: undefined, loading: false, error });
      }
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
  }, [src]);

  if (state.src !== src) {
    return { data: undefined, loading: Boolean(src), error: undefined };
  }
  return { data: state.data, loading: state.loading, error: state.error };
}
