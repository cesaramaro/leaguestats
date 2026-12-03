import SummonerCard from "@/components/summoner/summoner-card";
import ProfileTint from "@/components/summoner/profile-tint";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { BackgroundSummoner } from "@/components/ui/background-layer";
import Matches from "@/components/match/matches";
import type { ChampionTint } from "@/lib/ddragon/tint";
import type { MatchSummary } from "@/lib/riot/match-summary";
import type { SummonerProfile } from "@/lib/riot/types";

interface Props {
  profile: SummonerProfile;
  /** The searched player's recent games, trimmed on the server to what the cards draw. */
  matches: MatchSummary[];
  /** Data Dragon patch for icon URLs. */
  version: string;
  /** Splash art of the player's most-played champion. */
  splash: string;
  /** That champion's tint, or null when there's no main (or its art didn't load). */
  tint: ChampionTint | null;
  /** When the server rendered the page, the reference for "x mins ago". */
  now: number;
}

/**
 * The profile page's markup, rendered on the server. Only the search bar runs in the browser.
 */
const SummonerView = ({ profile, matches, version, splash, tint, now }: Props) => {
  return (
    <ProfileTint tint={tint}>
      <BackgroundSummoner imageSrc={splash}>
        <div className="w-full max-w-268 m-auto xl:overflow-hidden">
          <div className="px-4 xl:fixed xl:px-0">
            <NavBarWSearch />
            <div className="flex justify-center xl:block xl:pl-6">
              <SummonerCard profile={profile} version={version} />
            </div>
          </div>
        </div>

        <div className="flex justify-center xl:justify-end w-full max-w-270 xl:h-screen m-auto py-6 xl:pb-0 xl:pt-32">
          <div className="w-full xl:w-auto xl:overflow-y-auto">
            <div className="px-4 xl:px-0 xl:mr-5">
              <Matches matches={matches} version={version} now={now} />
            </div>
          </div>
        </div>
      </BackgroundSummoner>
    </ProfileTint>
  );
};

export default SummonerView;
