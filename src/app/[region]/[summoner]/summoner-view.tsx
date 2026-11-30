"use client";

import SummonerCard from "@/components/summoner/summoner-card";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { DDragonVersion } from "@/components/ui/ddragon-version";
import { useDominantColor } from "@/components/ui/dominant-color";
import { BackgroundSummoner } from "@/components/ui/background-layer";
import Matches from "@/components/match/matches";
import { shiftColor } from "@/lib/color";
import type { MatchSummary } from "@/lib/riot/match-summary";
import type { SummonerProfile } from "@/lib/riot/types";

interface Props {
  profile: SummonerProfile;
  /** The searched player's recent games, trimmed on the server to what the cards draw. */
  matches: MatchSummary[];
  /** Data Dragon patch for icon URLs. */
  version: string;
  /** Champion ID -> Data Dragon key, for the champions on this page. */
  championKeys?: Readonly<Record<number, string>>;
  /** Splash art of the player's most-played champion. */
  splash: string;
}

/** Client half of the profile page: tints everything with the splash art's dominant color. */
const SummonerView = ({ profile, matches, version, championKeys, splash }: Props) => {
  const { data } = useDominantColor(splash);
  const color = shiftColor(data);

  return (
    <DDragonVersion version={version} championKeys={championKeys}>
      <BackgroundSummoner color={color} imageSrc={splash}>
        <div className="w-1072 m-auto overflow-hidden">
          <div className="fixed">
            <NavBarWSearch color={color} />
            <div className="pl-6">
              <SummonerCard profile={profile} color={color} />
            </div>
          </div>
        </div>

        <div className="flex justify-end w-1080 h-screen m-auto pt-32">
          <div className="overflow-y-auto">
            <div className="mr-5">
              <Matches matches={matches} color={color} />
            </div>
          </div>
        </div>
      </BackgroundSummoner>
    </DDragonVersion>
  );
};

export default SummonerView;
