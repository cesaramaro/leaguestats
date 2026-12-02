import "server-only";
import { unstable_cache } from "next/cache";
import sharp from "sharp";
import { testOrigin } from "@/lib/test-origin";
import { accentFor, champTint, averageColor } from "@/lib/tint";

/** A champion's page tint, read from its splash art. */
export interface ChampionTint {
  /** The splash's own color (the average of its pixels). */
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

/** The page waits for the tint, so a slow download gives up and the page keeps the default. */
const DOWNLOAD_TIMEOUT_MS = 3000;

/** Splash art rarely changes, so a day between checks is plenty. */
const REVALIDATE_SECONDS = 86_400;

/** The tint for any splash image (JPEG, PNG or WebP bytes). */
export async function tintFromImage(image: Buffer): Promise<ChampionTint> {
  const pixels = await sharp(image).resize(SAMPLE_WIDTH, SAMPLE_HEIGHT, { fit: "fill" }).removeAlpha().raw().toBuffer();
  const sampled = averageColor(pixels, 3);
  const champ = champTint(sampled);
  return { sampled, champ, accent: accentFor(champ) };
}

async function sampleSplash(championKey: string, skin: number): Promise<ChampionTint | null> {
  const res = await fetch(`${origin()}/cdn/img/champion/splash/${encodeURIComponent(championKey)}_${skin}.jpg`, {
    cache: "no-store", // the tint is cached below; the image itself isn't needed again
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
  });
  if (res.status === 404) {
    return null; // no splash for this champion: cached too, so it isn't downloaded on every view
  }
  if (!res.ok) {
    throw new Error(`Data Dragon splash for ${championKey}: ${res.status}`);
  }
  return tintFromImage(Buffer.from(await res.arrayBuffer()));
}

/**
 * The tint for a champion (its default skin unless `skin` says otherwise), computed on the server from its Data Dragon splash, so the page arrives
 * already tinted (no canvas, no CORS, no flash of the default color). Null when the champion has no
 * splash. Cached per champion for a day: splash URLs don't change with the patch, so the patch isn't
 * part of the key. A download that fails or times out throws and isn't cached, so the next view tries
 * again.
 */
export function getChampionTint(championKey: string, skin = 0): Promise<ChampionTint | null> {
  return unstable_cache(() => sampleSplash(championKey, skin), ["champion-tint", championKey, String(skin)], {
    revalidate: REVALIDATE_SECONDS,
  })();
}
