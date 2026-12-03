"use server";

import { redirect } from "next/navigation";
import { resolveSearch, type SearchState } from "@/lib/search";

/**
 * The search bar's form action: opens the typed Riot ID's profile. It runs on the server, so search
 * works before JavaScript loads, or without it (the browser gets a 303 redirect). For input that
 * isn't a Riot ID in a known region it returns the input with an error, so the form keeps it.
 *
 * Next requires server actions to be async. The work itself is synchronous, so the result is
 * returned as a resolved promise rather than awaited.
 */
export async function searchSummoner(previous: SearchState, formData: FormData): Promise<SearchState> {
  const result = resolveSearch(previous, formData);
  if (typeof result === "string") {
    redirect(result);
  }
  return Promise.resolve(result);
}
