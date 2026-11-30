"use client";

import { createContext, useContext, type ReactNode } from "react";
import { FALLBACK_VERSION } from "@/lib/ddragon/urls";

const VersionContext = createContext(FALLBACK_VERSION);

/** Gives the components below it the current Data Dragon patch for their image URLs. */
export function DDragonVersion({ version, children }: { version: string; children: ReactNode }) {
  return <VersionContext value={version}>{children}</VersionContext>;
}

export const useDDragonVersion = () => useContext(VersionContext);
