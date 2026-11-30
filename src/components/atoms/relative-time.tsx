"use client";

import { useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/time-ago";

/** How often the labels catch up with the clock: a label is at most this late after its minute turns. */
const TICK = 15_000;

/** One clock for every label on the page: the time of the last tick. */
let lastTick = 0;
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

/**
 * The real time, refreshed once a tick. Between ticks it returns the same value, as
 * useSyncExternalStore needs; a label that mounts long after the last tick starts from the real time.
 */
const getSnapshot = () => {
  const now = Date.now();
  if (Math.abs(now - lastTick) >= TICK) {
    lastTick = now;
  }
  return lastTick;
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  timer ??= setInterval(() => {
    lastTick = Date.now();
    for (const notify of listeners) {
      notify();
    }
  }, TICK);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      clearInterval(timer);
      timer = undefined;
    }
  };
};

interface RelativeTimeProps {
  /** When it happened (ms since the epoch). */
  time: number;
  /**
   * The server's "now" when it rendered. The server and hydration both label from it, so they match
   * without suppressHydrationWarning; then the label follows the browser's clock.
   */
  now: number;
  className?: string;
}

/** "5 mins ago", as a `<time>` with the exact moment for machines and a hover title. */
const RelativeTime = ({ time, now, className }: RelativeTimeProps) => {
  const current = useSyncExternalStore(subscribe, getSnapshot, () => now);
  const iso = new Date(time).toISOString();
  return (
    <time dateTime={iso} title={iso.replace("T", " ").slice(0, 16)} className={className}>
      {timeAgo(time, current)}
    </time>
  );
};

export default RelativeTime;
