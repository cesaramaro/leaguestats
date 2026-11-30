/** Regions as they appear in URLs, with Riot's platform host and regional cluster. */
export const REGIONS = {
  na: { name: "North America", platform: "na1", cluster: "americas" },
  euw: { name: "Europe West", platform: "euw1", cluster: "europe" },
  eune: { name: "Europe Nordic & East", platform: "eun1", cluster: "europe" },
  kr: { name: "Korea", platform: "kr", cluster: "asia" },
  jp: { name: "Japan", platform: "jp1", cluster: "asia" },
  br: { name: "Brazil", platform: "br1", cluster: "americas" },
  lan: { name: "Latin America North", platform: "la1", cluster: "americas" },
  las: { name: "Latin America South", platform: "la2", cluster: "americas" },
  oce: { name: "Oceania", platform: "oc1", cluster: "sea" },
  tr: { name: "Türkiye", platform: "tr1", cluster: "europe" },
  ru: { name: "Russia", platform: "ru", cluster: "europe" },
} as const;

export type Region = keyof typeof REGIONS;

export function isRegion(value: string): value is Region {
  return Object.hasOwn(REGIONS, value);
}
