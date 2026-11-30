import GlassCard from "@/components/atoms/glass-card";
import RelativeTime from "@/components/atoms/relative-time";
import Footer from "@/components/molecules/footer";
import FormGuide from "@/components/molecules/form-guide";
import type { StatItem } from "@/components/molecules/stat-strip";
import Tabs from "@/components/molecules/tabs";
import ChampionList from "@/components/organisms/champion-list";
import MatchCard from "@/components/organisms/match-card";
import MiniIdentity from "@/components/organisms/mini-identity";
import ProfileHero from "@/components/organisms/profile-hero";
import ProfileNav from "@/components/organisms/profile-nav";
import RankCard from "@/components/organisms/rank-card";
import EmptyState from "@/components/organisms/empty-state";
import Notice from "@/components/molecules/notice";
import { RefreshButton, RefreshProvider } from "@/components/organisms/refresh";
import Button from "@/components/atoms/button";
import Teammates from "@/components/organisms/teammates";
import Backdrop from "@/components/templates/backdrop";
import ProfileLayout from "@/components/templates/profile-layout";
import TopBar from "@/components/templates/top-bar";
import { profileIcon } from "@/lib/ddragon/urls";
import { winRate } from "@/lib/format";
import type { MatchSummary, PlayerSummary } from "@/lib/riot/match-summary";
import {
  championStats,
  queueBySlug,
  queueSlug,
  emblemFor,
  queueName,
  rankName,
  recentAverages,
  resultOf,
  soloQueue,
  teammates,
} from "@/lib/riot/profile-stats";
import type { Region } from "@/lib/riot/regions";
import { riotIdSlug } from "@/lib/riot/riot-id";
import type { SummonerProfile } from "@/lib/riot/types";

interface Props {
  region: Region;
  profile: SummonerProfile;
  /** The player's recent games, newest first, trimmed on the server to what the cards draw. */
  matches: MatchSummary[];
  /** Data Dragon patch for icon URLs. */
  version: string;
  /** Splash art of the player's main. */
  splash: string;
  /** The main's name ("Ahri"), for "Ahri main". */
  main?: string;
  /** The page's tint (the main's), as a hex color; the default violet without one. */
  tint?: string;
  /** Each champion's tint by Data Dragon key, for its match cards. */
  tints: ReadonlyMap<string, string | undefined>;
  /** Recent games that didn't load (League's servers were busy): the page says so where they'd be. */
  missingMatches: number;
  /** The selected queue filter (`?queue=`). */
  queue?: string;
  /** When the server rendered the page, the reference for "x mins ago". */
  now: number;
}

const slugOf = (match: MatchSummary) => queueSlug(queueName(match));

/** Said where a part of the profile would be when League's servers didn't send it. */
const BUSY = "League's servers are busy. Refresh in a minute to try again.";

const SHELL = "mx-auto w-full max-w-[1160px] px-4 sm:px-6";

/** The StatStrip: rank, win rate and form first, each explained in a tooltip. */
function heroStats(profile: SummonerProfile, matches: MatchSummary[]): StatItem[] {
  const solo = soloQueue(profile.ranked ?? []);
  const recent = recentAverages(matches);
  const over = recent ? `last ${recent.games} ${recent.games === 1 ? "game" : "games"}` : "no recent games";
  // A rank with no games yet has no win rate, not 0%.
  const wr = solo && solo.wins + solo.losses > 0 ? winRate(solo.wins, solo.losses) : null;
  return [
    {
      label: "Rank",
      value: profile.ranked === null ? "–" : solo ? rankName(solo) : "Unranked",
      sub: profile.ranked === null ? "didn't load" : solo ? `${solo.leaguePoints} LP` : "Play ranked to get placed",
      media: emblemFor(solo?.tier),
      hint: "Your Solo/Duo rank this season.",
    },
    {
      label: "Win rate",
      value: wr === null ? "–" : `${wr}%`,
      sub: solo ? `${solo.wins}W ${solo.losses}L` : "no ranked games",
      tone: wr === null ? undefined : wr >= 50 ? "win" : "loss",
      hint: "Win rate: the share of this season's Solo/Duo games you won.",
    },
    {
      label: "KDA",
      value: recent?.kda ?? "–",
      sub: over,
      hint: "KDA: kills plus assists for each death.",
    },
    {
      label: "CS/min",
      value: recent?.csPerMinute ?? "–",
      sub: over,
      hint: "Creep score per minute: minions and monsters killed, for each minute played.",
    },
    {
      label: "Kill part.",
      value: recent && recent.kp !== null ? `${recent.kp}%` : "–",
      sub: over,
      hint: "Kill participation: the share of your team's kills you took part in.",
    },
  ];
}

/**
 * The profile's Summary, rendered on the server: the hero on the art with the answer first, the
 * section tabs, then the side cards (rank, form, champions, teammates) beside the games.
 */
const SummonerView = ({
  region,
  profile,
  matches,
  missingMatches,
  version,
  splash,
  main,
  tint,
  tints,
  queue,
  now,
}: Props) => {
  const { gameName, tagLine } = profile.account;
  const solo = soloQueue(profile.ranked ?? []);
  const icon = profileIcon(version, profile.summoner.profileIconId);
  const games = matches.filter((m): m is MatchSummary & { player: PlayerSummary } => m.player !== null);
  // Remakes don't count, as in the numbers this captions.
  const counted = recentAverages(games)?.games ?? 0;
  const over = `last ${counted} ${counted === 1 ? "game" : "games"}`;
  const champions = championStats(games);
  const mates = teammates(games);

  // Queue tabs: All, then each queue in these games, plus a known queue the URL asks for that has no
  // games (it gets an empty state). Anything else shows everything.
  const queues = new Map(games.map((m) => [slugOf(m), queueName(m)]));
  const asked = queue ? queueBySlug(queue) : undefined;
  if (queue && asked) {
    queues.set(queue, asked);
  }
  const selected = queue && queues.has(queue) ? queue : "all";
  const shown = selected === "all" ? games : games.filter((m) => slugOf(m) === selected);
  const allHref = `/${region}/${riotIdSlug(profile.account)}`;

  const updated = (
    <>
      Updated <RelativeTime time={now} now={now} />
    </>
  );
  const refresh = <RefreshButton />;

  return (
    <RefreshProvider games={matches.map((m) => m.id)} incomplete={missingMatches > 0 || profile.ranked === null}>
      <Backdrop src={splash} tint={tint} fade>
        <TopBar search={{ keepFromPath: true }} patch={version} className={SHELL} />
        {/* One parent for the hero, the section tabs and the body, so the tabs can stick all the way down. */}
        <div>
          <div className={`${SHELL} mt-16 mb-5 sm:mt-24 lg:mt-[110px]`}>
            <ProfileHero
              name={gameName}
              tag={tagLine}
              region={region}
              level={profile.summoner.summonerLevel}
              iconSrc={icon}
              main={main}
              updated={updated}
              stats={heroStats(profile, games)}
              action={refresh}
            />
          </div>
          <ProfileNav
            className={SHELL}
            sections={[{ label: "Summary", value: "summary", href: `/${region}/${riotIdSlug(profile.account)}` }]}
            value="summary"
            aside={updated}
            identity={
              <MiniIdentity
                name={gameName}
                tag={tagLine}
                iconSrc={icon}
                rank={
                  solo ? { label: rankName(solo), lp: solo.leaguePoints, emblemSrc: emblemFor(solo.tier) } : undefined
                }
              />
            }
            action={refresh}
          />
          <ProfileLayout
            className="pt-5 pb-12"
            aside={
              <>
                {profile.ranked === null ? (
                  <Notice tone="warn" title="Your rank didn't load">
                    {BUSY}
                  </Notice>
                ) : (
                  <RankCard ranked={profile.ranked} />
                )}
                {games.length > 0 ? (
                  <GlassCard as="section" aria-label="Form">
                    <FormGuide results={games.map(resultOf)} />
                  </GlassCard>
                ) : null}
                {champions.length > 0 ? <ChampionList champions={champions} version={version} caption={over} /> : null}
                {mates.length > 0 ? <Teammates players={mates} caption={over} /> : null}
              </>
            }
            main={
              <>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Tabs
                    label="Queue"
                    value={selected}
                    items={[
                      { label: "All", value: "all", count: games.length },
                      ...[...queues].map(([slug, label]) => ({
                        label,
                        value: slug,
                        count: games.filter((m) => slugOf(m) === slug).length,
                      })),
                    ]}
                  />
                  <span className="font-mono text-data text-ink-muted">
                    Showing {shown.length} of {games.length}
                  </span>
                </div>
                {missingMatches > 0 ? (
                  <Notice
                    tone="warn"
                    title={
                      games.length === 0
                        ? "Your recent games didn't load"
                        : `${missingMatches} of your last ${matches.length + missingMatches} games didn't load`
                    }
                  >
                    {BUSY}
                  </Notice>
                ) : null}
                {shown.map((m) => (
                  <MatchCard key={m.id} match={m} tint={tints.get(m.player.championKey)} version={version} now={now} />
                ))}
                {games.length > 0 && shown.length === 0 && selected !== "all" ? (
                  <EmptyState
                    compact
                    code="0 games"
                    title={`No ${queues.get(selected) ?? ""} games yet`}
                    actions={
                      <Button href={allHref} variant="champ" size="sm">
                        Show all queues
                      </Button>
                    }
                  >
                    <p className="m-0">None of the last {games.length} games were in this queue.</p>
                  </EmptyState>
                ) : null}
                {games.length === 0 && missingMatches === 0 ? (
                  <EmptyState compact code="0 games" title="No games yet">
                    <p className="m-0">Play a game, then refresh: it shows up here with its build and stats.</p>
                  </EmptyState>
                ) : null}
              </>
            }
          />
        </div>
        <Footer patch={version} className="px-4 pb-6 sm:px-6" />
      </Backdrop>
    </RefreshProvider>
  );
};

export default SummonerView;
