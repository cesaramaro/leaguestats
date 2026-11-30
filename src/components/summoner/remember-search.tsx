"use client";

import { useEffect } from "react";
import { saveRecentSearch } from "@/lib/recent-searches";
import type { Region } from "@/lib/riot/regions";

/**
 * Adds the profile on screen to the search bar's recent searches. It runs on the profile page, not
 * when the search is submitted, so only Riot IDs that were found get suggested again.
 */
const RememberSearch = ({ riotId, region }: { riotId: string; region: Region }) => {
  useEffect(() => {
    saveRecentSearch({ riotId, region });
  }, [riotId, region]);
  return null;
};

export default RememberSearch;
