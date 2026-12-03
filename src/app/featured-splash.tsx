"use client";

import { createContext, use, useState, type ReactNode } from "react";
import SplashPicker from "@/components/home/splash-picker";
import Backdrop from "@/components/layout/backdrop";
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

interface FeaturedSplashProps {
  items: Featured[];
  children: ReactNode;
}

/**
 * The home page's featured splash: the Backdrop shows the chosen art and takes its tint, so picking
 * a splash swaps the art and re-tints the page. Its pickers (FeaturedPicker) can sit anywhere inside.
 */
export const FeaturedSplash = ({ items, children }: FeaturedSplashProps) => {
  const [current, setCurrent] = useState(0);
  const featured = items[current];
  return (
    <FeaturedContext value={{ items, current, pick: setCurrent }}>
      <Backdrop src={featured?.src} position={featured?.position} tint={featured?.tint} scrim="launcher">
        {children}
      </Backdrop>
    </FeaturedContext>
  );
};

interface FeaturedPickerProps {
  align?: "start" | "end";
  className?: string;
}

/** Chooses the featured splash. Names the featured champion (and skin), so it's also the art's credit. */
export const FeaturedPicker = ({ align, className }: FeaturedPickerProps) => {
  const { items, current, pick } = useFeatured();
  return <SplashPicker items={items} value={current} onChange={pick} align={align} className={className} />;
};
