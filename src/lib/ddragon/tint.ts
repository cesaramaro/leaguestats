import "server-only";
import { unstable_cache } from "next/cache";
import sharp from "sharp";
import { testOrigin } from "@/lib/test-origin";
import { accentFor, champTint, dominantColor } from "@/lib/tint";

/** A champion's page tint, read from its splash art. */
export interface ChampionTint {
  /** The splash's own color (the most saturated large region). */
  sampled: string;
  /** `--champ`: the sampled color as a tint that reads on glass. */
  champ: string;
  /** `--champ-accent`: its complement, for selection. */
  accent: string;
}

/** DDRAGON_ORIGIN replaces Data Dragon for the end-to-end tests. */
const origin = () => testOrigin("DDRAGON_ORIGIN") ?? "https://ddragon.leagueoflegends.com";

/** Small enough to read fast, big enough that a region is still a region. */
const SAMPLE_WIDTH = 64;
const SAMPLE_HEIGHT = 38;

async function sampleSplash(championKey: string): Promise<ChampionTint> {
  const res = await fetch(`${origin()}/cdn/img/champion/splash/${encodeURIComponent(championKey)}_0.jpg`, {
    cache: "no-store", // the tint is cached below; the image itself isn't needed again
  });
  if (!res.ok) {
    throw new Error(`Data Dragon splash for ${championKey}: ${res.status}`);
  }
  const pixels = await sharp(Buffer.from(await res.arrayBuffer()))
    .resize(SAMPLE_WIDTH, SAMPLE_HEIGHT, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();
  const sampled = dominantColor(pixels, 3);
  const champ = champTint(sampled);
  return { sampled, champ, accent: accentFor(champ) };
}

/**
 * The tint for a champion, computed on the server from its Data Dragon splash, so the page arrives
 * already tinted (no canvas, no CORS, no flash of the default color). Cached per champion and patch;
 * a failed download throws and isn't cached.
 */
export function getChampionTint(championKey: string, version: string): Promise<ChampionTint> {
  return unstable_cache(() => sampleSplash(championKey), ["champion-tint", championKey, version], {
    revalidate: false,
  })();
}
