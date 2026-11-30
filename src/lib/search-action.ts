"use server";

import { redirect } from "next/navigation";
import { isRegion } from "@/lib/riot/regions";
import { parseRiotId, riotIdSlug } from "@/lib/riot/riot-id";

/**
 * The search bar's form action: opens the typed Riot ID's profile. It runs on the server, so search
 * works before JavaScript loads, or without it (the browser gets a 303 redirect). Input that isn't a
 * Riot ID in a known region does nothing; the form stays where it is.
 */
// Server actions must be async functions, even with nothing to await.
// eslint-disable-next-line @typescript-eslint/require-await
export async function searchSummoner(formData: FormData): Promise<void> {
  const typed = formData.get("summoner");
  const region = formData.get("region");
  if (typeof typed !== "string" || typeof region !== "string" || !isRegion(region)) {
    return;
  }
  const riotId = parseRiotId(typed, region);
  if (!riotId) {
    return;
  }
  // The region is one of ours and the Riot ID is encoded, so this always stays on this site.
  redirect(`/${region}/${riotIdSlug(riotId)}`);
}
