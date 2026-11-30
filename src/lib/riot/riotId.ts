import { REGIONS, type Region } from "./regions";

export interface RiotId {
  gameName: string;
  tagLine: string;
}

/**
 * Reads what someone typed ("Name#TAG", or just "Name") or a URL segment ("Name-TAG").
 * Without a tag, the region's default tag is assumed.
 */
export function parseRiotId(input: string, region: Region): RiotId | null {
  const text = input.trim();
  const sep = text.includes("#") ? text.lastIndexOf("#") : text.lastIndexOf("-");
  const gameName = (sep === -1 ? text : text.slice(0, sep)).trim();
  const tagLine = (sep === -1 ? REGIONS[region].tag : text.slice(sep + 1)).trim();
  if (!gameName || !tagLine) {
    return null;
  }
  return { gameName, tagLine };
}

/** The URL segment for a Riot ID: "Name-TAG", each part encoded. */
export function riotIdSlug({ gameName, tagLine }: RiotId): string {
  return `${encodeURIComponent(gameName)}-${encodeURIComponent(tagLine)}`;
}
