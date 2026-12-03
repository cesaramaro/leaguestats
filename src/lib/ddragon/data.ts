import "server-only";
import { testOrigin } from "@/lib/test-origin";

const DAY = 60 * 60 * 24;

/** DDRAGON_ORIGIN replaces Data Dragon for server-side data; only the end-to-end tests set it. */
const origin = () => testOrigin("DDRAGON_ORIGIN") ?? "https://ddragon.leagueoflegends.com";

/** The current patch, e.g. "16.23.1". Patches ship every two weeks; checking daily is plenty. */
export async function getVersion(): Promise<string> {
  const res = await fetch(`${origin()}/api/versions.json`, { next: { revalidate: DAY } });
  if (!res.ok) {
    throw new Error(`Data Dragon versions: ${res.status}`);
  }
  const [latest] = (await res.json()) as string[];
  if (!latest) {
    throw new Error("Data Dragon returned no versions");
  }
  return latest;
}

/** A champion as Data Dragon names it. */
export interface Champion {
  /** The key used in image paths ("MonkeyKing"). */
  key: string;
  /** The name players see ("Wukong"). */
  name: string;
}

async function loadChampions(version: string): Promise<Map<number, Champion>> {
  const res = await fetch(`${origin()}/cdn/${version}/data/en_US/champion.json`, {
    next: { revalidate: false }, // a given patch's data never changes
  });
  if (!res.ok) {
    throw new Error(`Data Dragon champions: ${res.status}`);
  }
  const { data } = (await res.json()) as { data: Record<string, { id: string; key: string; name?: string }> };
  return new Map(Object.values(data).map((c) => [Number(c.key), { key: c.id, name: c.name ?? c.id }]));
}

/** Each patch's champions, read once per server: a patch's data never changes. */
const championsByVersion = new Map<string, Promise<Map<number, Champion>>>();

/** Champion ID (as in mastery and match data) -> its Data Dragon key and display name. */
export function getChampions(version: string): Promise<Map<number, Champion>> {
  let champions = championsByVersion.get(version);
  if (!champions) {
    champions = loadChampions(version);
    championsByVersion.set(version, champions);
    // A failed read isn't kept, so the next request tries again.
    champions.catch(() => championsByVersion.delete(version));
  }
  return champions;
}
