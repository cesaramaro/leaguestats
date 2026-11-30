"use client";

import { useSyncExternalStore } from "react";
import { timeAgo } from "@/lib/time-ago";

const MINUTE = 60_000;

/** Ticks once a minute, which is as fine as the labels get. */
const subscribe = (onTick: () => void) => {
  const timer = setInterval(onTick, MINUTE);
  return () => {
    clearInterval(timer);
  };
};

/** The current minute: stable between ticks, as useSyncExternalStore needs. */
const currentMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;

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
  const current = useSyncExternalStore(subscribe, currentMinute, () => now);
  const iso = new Date(time).toISOString();
  return (
    <time dateTime={iso} title={iso.replace("T", " ").slice(0, 16)} className={className}>
      {timeAgo(time, current)}
    </time>
  );
};

export default RelativeTime;
