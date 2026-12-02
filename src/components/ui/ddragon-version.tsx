"use client";

import { createContext, use, type ReactNode } from "react";
import { FALLBACK_VERSION } from "@/lib/ddragon/urls";

interface DDragon {
  version: string;
  /** Champion ID -> Data Dragon key ("MonkeyKing"), for the champions on the page. */
  championKeys: Readonly<Record<number, string>>;
}

const DDragonContext = createContext<DDragon>({ version: FALLBACK_VERSION, championKeys: {} });

interface DDragonVersionProps {
  version: string;
  championKeys?: Readonly<Record<number, string>>;
  children: ReactNode;
}

/** Gives the components below it the current Data Dragon patch and champion keys for their image URLs. */
export const DDragonVersion = ({ version, championKeys = {}, children }: DDragonVersionProps) => {
  return <DDragonContext value={{ version, championKeys }}>{children}</DDragonContext>;
};

export const useDDragonVersion = () => use(DDragonContext).version;

/**
 * The Data Dragon key for a champion. Match data's `championName` usually matches it but not
 * always (Riot sends "FiddleSticks"; the image is "Fiddlesticks.png"), so the ID wins when known.
 */
export const useChampionKey = (championId: number, championName: string) =>
  use(DDragonContext).championKeys[championId] ?? championName;
