"use client";

import { createContext, use, useState, type ReactNode } from "react";
import SplashPicker from "@/components/molecules/splash-picker";
import Backdrop from "@/components/templates/backdrop";
import type { Featured } from "./featured";

interface FeaturedState {
  items: Featured[];
  current: number;
  pick: (index: number) => void;
}

const FeaturedContext = createContext<FeaturedState | null>(null);

const useFeatured = () => {
  const state = use(FeaturedContext);
  if (!state) {
    throw new Error("Featured parts need a FeaturedSplash");
  }
  return state;
};

/**
 * The home page's featured splash: the Backdrop shows the chosen art and takes its tint, so picking
 * a splash swaps the art and re-tints the page. Its pickers (FeaturedPicker) can sit anywhere inside.
 */
export const FeaturedSplash = ({ items, children }: { items: Featured[]; children: ReactNode }) => {
  const [current, setCurrent] = useState(0);
  const featured = items[current];
  return (
    <FeaturedContext value={{ items, current, pick: setCurrent }}>
      <Backdrop src={featured?.src} position={featured?.position} tint={featured?.tint}>
        {children}
      </Backdrop>
    </FeaturedContext>
  );
};

/** Chooses the featured splash. Names the featured champion (and skin), so it's also the art's credit. */
export const FeaturedPicker = ({ align, className }: { align?: "start" | "end"; className?: string }) => {
  const { items, current, pick } = useFeatured();
  return <SplashPicker items={items} value={current} onChange={pick} align={align} className={className} />;
};
