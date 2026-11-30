import SummonerCard from "@/components/summoner/summoner-card";
import ProfileTint from "@/components/summoner/profile-tint";
import Backdrop from "@/components/templates/backdrop";
import ProfileLayout from "@/components/templates/profile-layout";
import TopBar from "@/components/templates/top-bar";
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
      <Backdrop src={splash} tint={tint?.champ} fade>
        <div className="mx-auto max-w-[1160px] px-4 pt-4 sm:px-6">
          <TopBar search={{ keepFromPath: true }} patch={version} />
        </div>
        <ProfileLayout
          className="pt-8 pb-12"
          aside={<SummonerCard profile={profile} version={version} />}
          main={
            // The match cards keep their fixed width for now; on narrow screens they scroll inside here.
            <div className="overflow-x-auto">
              <Matches matches={matches} version={version} now={now} />
            </div>
          }
        />
      </Backdrop>
    </ProfileTint>
  );
};

export default SummonerView;
