/**
 * Regions as they appear in URLs: Riot's platform host, the regional cluster for matches,
 * the cluster for account lookups (account-v1 has no SEA host), and the tag new accounts get.
 */
export const REGIONS = {
  na: { name: "North America", platform: "na1", cluster: "americas", accounts: "americas", tag: "NA1" },
  euw: { name: "Europe West", platform: "euw1", cluster: "europe", accounts: "europe", tag: "EUW" },
  eune: { name: "Europe Nordic & East", platform: "eun1", cluster: "europe", accounts: "europe", tag: "EUNE" },
  kr: { name: "Korea", platform: "kr", cluster: "asia", accounts: "asia", tag: "KR1" },
  jp: { name: "Japan", platform: "jp1", cluster: "asia", accounts: "asia", tag: "JP1" },
  br: { name: "Brazil", platform: "br1", cluster: "americas", accounts: "americas", tag: "BR1" },
  lan: { name: "Latin America North", platform: "la1", cluster: "americas", accounts: "americas", tag: "LAN" },
  las: { name: "Latin America South", platform: "la2", cluster: "americas", accounts: "americas", tag: "LAS" },
  oce: { name: "Oceania", platform: "oc1", cluster: "sea", accounts: "americas", tag: "OCE" },
  tr: { name: "Türkiye", platform: "tr1", cluster: "europe", accounts: "europe", tag: "TR1" },
  ru: { name: "Russia", platform: "ru", cluster: "europe", accounts: "europe", tag: "RU" },
} as const;

export type Region = keyof typeof REGIONS;

export function isRegion(value: string): value is Region {
  return Object.hasOwn(REGIONS, value);
}
