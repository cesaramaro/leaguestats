import { isRegion } from "@/lib/riot/regions";
import { parseRiotId, riotIdSlug } from "@/lib/riot/riot-id";

/** What the search bar shows after a search that didn't go anywhere: the input back, and why. */
export interface SearchState {
  summoner: string;
  region: string;
  error?: string;
  /** Counts the searches that came back, so the field remounts and takes focus after each one. */
  attempt?: number;
}

/**
 * Where a search goes: the profile path for a Riot ID in a known region, or, when it can't go
 * anywhere, the input back with the reason.
 */
export function resolveSearch(previous: SearchState, formData: FormData): string | SearchState {
  const typed = formData.get("summoner");
  const region = formData.get("region");
  const state = {
    summoner: typeof typed === "string" ? typed : "",
    region: typeof region === "string" && isRegion(region) ? region : "na",
    attempt: (previous.attempt ?? 0) + 1,
  };
  if (typeof region !== "string" || !isRegion(region)) {
    return { ...state, error: "Pick a region from the list." };
  }
  const riotId = parseRiotId(state.summoner, region);
  if (!riotId) {
    return { ...state, error: "Enter a Riot ID, like Name#NA1." };
  }
  // The region is one of ours and the Riot ID is encoded, so this always stays on this site.
  return `/${region}/${riotIdSlug(riotId)}`;
}
