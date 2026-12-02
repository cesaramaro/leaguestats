/**
 * Game art from Data Dragon, Riot's official static asset CDN. Riot's developer policy
 * allows Data Dragon and the press kit; community mirrors are not allowed.
 */
const CDN = "https://ddragon.leagueoflegends.com/cdn";

/** Used only when no patch was loaded (for example in unit tests). */
export const FALLBACK_VERSION = "16.23.1";

export const championIcon = (version: string, championKey: string) =>
  `${CDN}/${version}/img/champion/${championKey}.png`;

/** A champion's splash art: the default skin (0) unless another is asked for. */
export const championSplash = (championKey: string, skin = 0) =>
  `${CDN}/img/champion/splash/${championKey}_${skin}.jpg`;

export const profileIcon = (version: string, id: number) => `${CDN}/${version}/img/profileicon/${id}.png`;

export const itemIcon = (version: string, id: number) => `${CDN}/${version}/img/item/${id}.png`;

/** Rune tree (style) icons. Paths are case-sensitive, as listed in runesReforged.json. */
const RUNE_STYLES: Record<number, string> = {
  8000: "7201_Precision",
  8100: "7200_Domination",
  8200: "7202_Sorcery",
  8300: "7203_Whimsy",
  8400: "7204_Resolve",
};

export const runeStyleIcon = (style: number): string | undefined => {
  const file = RUNE_STYLES[style];
  return file ? `${CDN}/img/perk-images/Styles/${file}.png` : undefined;
};
