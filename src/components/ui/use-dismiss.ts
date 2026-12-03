"use client";

import { useEffect, type FocusEvent, type KeyboardEvent, type RefObject } from "react";

/**
 * Closes a menu or panel when the pointer goes down outside it, when focus moves to something
 * outside it (tabbing away), or on Escape, which also returns focus to the toggle (the root's first
 * button). Blur alone isn't enough: Safari and Firefox on macOS don't focus a button
 * that's clicked, so a click inside the menu blurs with nothing to say where focus went, and closing
 * on that would unmount the menu before the click lands.
 *
 * @returns the `onBlur` and `onKeyDown` handlers for the menu's root
 */
export function useDismiss(root: RefObject<HTMLElement | null>, open: boolean, close: () => void) {
  useEffect(() => {
    if (!open) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) {
        close();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [root, open, close]);

  return {
    onBlur: (event: FocusEvent<HTMLElement>) => {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
        close();
      }
    },
    onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "Escape" && open) {
        close();
        root.current?.querySelector("button")?.focus();
      }
    },
  };
}
