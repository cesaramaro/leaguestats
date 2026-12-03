"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => {
    window.removeEventListener("scroll", onChange);
  };
};

interface PinOnScrollProps {
  children: ReactNode;
  className?: string;
}

/**
 * Keeps its children stuck to the top of the viewport and marks them `data-scrolled` once the page
 * has scrolled, so the bar inside can pin flat (`group-data-scrolled:` styles).
 */
const PinOnScroll = ({ children, className }: PinOnScrollProps) => {
  const scrolled = useSyncExternalStore(
    subscribe,
    () => window.scrollY > 0,
    () => false,
  );
  return (
    <div className={className} data-scrolled={scrolled || undefined}>
      {children}
    </div>
  );
};

export default PinOnScroll;
