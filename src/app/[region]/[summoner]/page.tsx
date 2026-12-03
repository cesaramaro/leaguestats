import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import Loading from "@/components/ui/loading";
import { getChampions, getVersion, type Champion } from "@/lib/ddragon/data";
import { getChampionTint } from "@/lib/ddragon/tint";
import { FALLBACK_VERSION, championSplash } from "@/lib/ddragon/urls";
import { getProfile } from "@/lib/riot/client";
import { summarizeMatch } from "@/lib/riot/match-summary";
import { isRegion, type Region } from "@/lib/riot/regions";
import { formatRiotId, parseRiotId, type RiotId } from "@/lib/riot/riot-id";
import RememberSearch from "@/components/search/remember-search";
import SummonerView from "./summoner-view";

interface Props {
  params: Promise<{ region: string; summoner: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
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

/** A champion's tint as a hex color, or undefined when its art can't be read (the page's tint shows instead). */
const tintFor = (key: string, skin?: number) =>
  getChampionTint(key, skin)
    .then((t) => t ?? undefined)
    .catch(() => undefined);

/** How long the page waits for the match cards' tints. Samples still running finish and are cached for the next view. */
const CARD_TINT_WAIT_MS = 800;

const withDeadline = <T,>(promise: Promise<T>, ms: number): Promise<T | undefined> => {
  let timer: number | undefined;
  const deadline = new Promise<undefined>((resolve) => {
    timer = setTimeout(resolve, ms);
  });
  return Promise.race([promise, deadline]).finally(() => {
    clearTimeout(timer);
  });
};

interface ProfileProps {
  region: Region;
  riotId: RiotId;
  queue?: string;
}

/** The profile itself: everything that waits for Riot and Data Dragon. */
const Profile = async ({ region, riotId, queue }: ProfileProps) => {
  // Art is decoration: if Data Dragon is down, the profile still renders with the pinned patch.
  // The champion list only needs the patch, so it loads while Riot answers.
  const versionPromise = getVersion().catch(() => FALLBACK_VERSION);
  const championsPromise = versionPromise.then((v) => getChampions(v)).catch(() => new Map<number, Champion>());
  const [data, version, champions] = await Promise.all([getProfile(region, riotId), versionPromise, championsPromise]);
  if (!data) {
    notFound();
  }

  // Only what the cards draw, with each champion's Data Dragon key and name, not match-v5's payload.
  const matches = data.matches.map((m) => summarizeMatch(m, data.profile.account.puuid, champions));

  const mainChampion = data.profile.mastery?.[0]?.championId;
  const main = mainChampion === undefined ? undefined : champions.get(mainChampion);
  const splash = main ? championSplash(main.key, data.skin) : "/images/morgana.jpg";
  // Tints are decoration too: the page's comes from the main, each match card's from the champion in
  // it. The page's is worth waiting for (up to the download's own timeout); a card's isn't, so the
  // cards wait briefly and show the page's tint until their champion's sample is cached.
  const keys = [...new Set(matches.flatMap((m) => (m.player ? [m.player.championKey] : [])))];
  // One sample per champion, so a card of the main shares the page's (unless the page shows another skin).
  const samples = new Map(keys.map((key) => [key, tintFor(key)]));
  const mainTint = main
    ? data.skin
      ? tintFor(main.key, data.skin)
      : (samples.get(main.key) ?? tintFor(main.key))
    : undefined;
  const [tint, ...cardTints] = await Promise.all([
    mainTint,
    ...keys.map((key) => withDeadline(samples.get(key) ?? Promise.resolve(undefined), CARD_TINT_WAIT_MS)),
  ]);
  const tints = new Map(keys.map((key, n) => [key, cardTints[n]]));

  return (
    <>
      <RememberSearch riotId={formatRiotId(data.profile.account)} region={region} />
      <SummonerView
        region={region}
        profile={data.profile}
        matches={matches}
        missingMatches={data.missingMatches}
        version={version}
        splash={splash}
        main={main?.name}
        tint={tint}
        tints={tints}
        queue={queue}
        now={renderedAt()}
      />
    </>
  );
};

/**
 * The profile streams in behind its skeletons (Loading). Without JavaScript the streamed profile
 * can't replace them, so Loading reloads the page with `?nojs`, which renders it in one piece.
 */
const SummonerPage = async ({ params, searchParams }: Props) => {
  const [{ region, summoner }, query] = await Promise.all([params, searchParams]);
  const riotId = riotIdFrom(region, summoner);
  if (!riotId || !isRegion(region)) {
    notFound();
  }
  const profile = (
    <Profile region={region} riotId={riotId} queue={typeof query.queue === "string" ? query.queue : undefined} />
  );
  if (query.nojs !== undefined) {
    return profile;
  }
  // The same URL, query and all, plus `nojs`, for the reload without JavaScript.
  const reload = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    for (const v of Array.isArray(value) ? value : [value ?? ""]) {
      reload.append(key, v);
    }
  }
  reload.append("nojs", "");
  return <Suspense fallback={<Loading reload={`?${reload.toString()}`} />}>{profile}</Suspense>;
};

export default SummonerPage;
