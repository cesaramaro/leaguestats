"use server";

import { redirect } from "next/navigation";
import { isRegion } from "@/lib/riot/regions";
import { parseRiotId, riotIdSlug } from "@/lib/riot/riot-id";

/** What the search bar shows after a search that didn't go anywhere: the input back, and why. */
export interface SearchState {
  summoner: string;
  region: string;
  error?: string;
}

/**
 * The search bar's form action: opens the typed Riot ID's profile. It runs on the server, so search
 * works before JavaScript loads, or without it (the browser gets a 303 redirect). For input that
 * isn't a Riot ID in a known region it returns the input with an error, so the form keeps it.
 */
// Server actions must be async functions, even with nothing to await.
// eslint-disable-next-line @typescript-eslint/require-await
export async function searchSummoner(_previous: SearchState, formData: FormData): Promise<SearchState> {
  const typed = formData.get("summoner");
  const region = formData.get("region");
  const state = {
    summoner: typeof typed === "string" ? typed : "",
    region: typeof region === "string" && isRegion(region) ? region : "na",
  };
  if (typeof region !== "string" || !isRegion(region)) {
    return { ...state, error: "Pick a region from the list." };
  }
  const riotId = parseRiotId(state.summoner, region);
  if (!riotId) {
    return { ...state, error: "Enter a Riot ID, like Name#NA1." };
  }
  // The region is one of ours and the Riot ID is encoded, so this always stays on this site.
  redirect(`/${region}/${riotIdSlug(riotId)}`);
}
