import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChampionKeys, getVersion } from "@/lib/ddragon/data";
import { getChampionTint } from "@/lib/ddragon/tint";
import { FALLBACK_VERSION, championSplash } from "@/lib/ddragon/urls";
import { getProfile } from "@/lib/riot/client";
import { summarizeMatch } from "@/lib/riot/match-summary";
import { isRegion } from "@/lib/riot/regions";
import { parseRiotId, type RiotId } from "@/lib/riot/riot-id";
import RememberSearch from "@/components/summoner/remember-search";
import SummonerView from "./summoner-view";

interface Props {
  params: Promise<{ region: string; summoner: string }>;
}

/** The Riot ID in a profile URL, or null for an unknown region or a malformed segment. */
function riotIdFrom(region: string, summoner: string): RiotId | null {
  if (!isRegion(region)) {
    return null;
  }
  try {
    return parseRiotId(decodeURIComponent(summoner), region, "url");
  } catch {
    return null; // a stray "%" that isn't an escape
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { region, summoner } = await params;
  const riotId = riotIdFrom(region, summoner);
  return { title: riotId ? `${riotId.gameName} #${riotId.tagLine}` : "Not found" };
}

/** When this request rendered: the reference for "x mins ago", so the browser shows the same label at first. */
const renderedAt = () => Date.now();

const SummonerPage = async ({ params }: Props) => {
  const { region, summoner } = await params;
  const riotId = riotIdFrom(region, summoner);
  if (!riotId || !isRegion(region)) {
    notFound();
  }

  // Art is decoration: if Data Dragon is down, the profile still renders with the pinned patch.
  // The champion keys only need the patch, so they load while Riot answers.
  const versionPromise = getVersion().catch(() => FALLBACK_VERSION);
  const keysPromise = versionPromise.then((v) => getChampionKeys(v)).catch(() => new Map<number, string>());
  const [data, version, keys] = await Promise.all([getProfile(region, riotId), versionPromise, keysPromise]);
  if (!data) {
    notFound();
  }

  // Only what the cards draw, with each champion's Data Dragon key, not match-v5's full payload.
  const matches = data.matches.map((m) => summarizeMatch(m, data.profile.account.puuid, keys));

  const mainChampion = data.profile.mastery[0]?.championId;
  const mainKey = mainChampion === undefined ? undefined : keys.get(mainChampion);
  const splash = mainKey ? championSplash(mainKey) : "/images/morgana.jpg";
  // The tint is decoration too: without it the page keeps the default violet.
  const tint = mainKey ? await getChampionTint(mainKey).catch(() => null) : null;

  const { gameName, tagLine } = data.profile.account;
  return (
    <>
      <RememberSearch riotId={`${gameName}#${tagLine}`} region={region} />
      <SummonerView
        profile={data.profile}
        matches={matches}
        version={version}
        splash={splash}
        tint={tint}
        now={renderedAt()}
      />
    </>
  );
};

export default SummonerPage;
