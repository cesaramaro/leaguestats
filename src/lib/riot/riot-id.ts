import { REGIONS, isRegion, type Region } from "./regions";

export interface RiotId {
  gameName: string;
  tagLine: string;
}

/**
 * Reads what someone typed ("Name#TAG", or just "Name") or, with `from: "url"`, a URL segment
 * ("Name-TAG"). Typed names can contain dashes, so only URL segments split at a dash.
 * Without a tag, the region's default tag is assumed.
 */
export function parseRiotId(input: string, region: Region, from: "search" | "url" = "search"): RiotId | null {
  const text = input.trim();
  const sep = text.includes("#") || from === "search" ? text.lastIndexOf("#") : text.lastIndexOf("-");
  const gameName = (sep === -1 ? text : text.slice(0, sep)).trim();
  const tagLine = (sep === -1 ? REGIONS[region].tag : text.slice(sep + 1)).trim();
  if (!gameName || !tagLine) {
    return null;
  }
  return { gameName, tagLine };
}

/** The region and Riot ID in a profile path (`/euw/Name-TAG`), or null for any other path. */
export function riotIdFromPath(path: string): { region: Region; riotId: RiotId } | null {
  const [, region, slug] = path.split("/");
  if (!region || !slug || !isRegion(region)) {
    return null;
  }
  try {
    const riotId = parseRiotId(decodeURIComponent(slug), region, "url");
    return riotId ? { region, riotId } : null;
  } catch {
    return null; // a stray "%" that isn't an escape
  }
}

/** The URL segment for a Riot ID: "Name-TAG", each part encoded. */
export function riotIdSlug({ gameName, tagLine }: RiotId): string {
  return `${encodeURIComponent(gameName)}-${encodeURIComponent(tagLine)}`;
}

/** A Riot ID as people write it: "Name#TAG". */
export function formatRiotId({ gameName, tagLine }: RiotId): string {
  return `${gameName}#${tagLine}`;
}

/** A profile's path: `/euw/Name-TAG`. */
export function profilePath(region: Region, riotId: RiotId): string {
  return `/${region}/${riotIdSlug(riotId)}`;
}

/**
 * The region a typed Riot ID's tag names, if any: "Name#EUW" is EUW, "Name#KR1" is Korea. Players'
 * own tags are often their region's code, so the search picks the region for them.
 */
export function regionFromTag(input: string): Region | null {
  const code = /#([a-z]+)\d*\s*$/i.exec(input)?.[1]?.toLowerCase();
  return code && isRegion(code) ? code : null;
}
