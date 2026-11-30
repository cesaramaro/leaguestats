"use client";

import SummonerCard from "@/components/summoner/SummonerCard";
import NavBarWSearch from "@/components/ui/NavBarWSearch";
import { useDominantColor } from "@/components/ui/DominantColor";
import { BackgroundSummoner } from "@/components/ui/BackgroundLayer";
import Matches from "@/components/match/Matches";
import { shiftColor } from "@/lib/color";
import type { Match, SummonerProfile } from "@/lib/riot/types";

/** Client half of the profile page: tints everything with the splash art's dominant colour. */
export default function SummonerView({ profile, matches }: { profile: SummonerProfile; matches: Match[] }) {
  const userName = String(profile.summoner.name);
  const highestMasteryID = profile.mastery[0]?.championId ?? 0;
  // TODO(NER-9): Community Dragon -> Data Dragon
  const imageSrc = `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-splashes/uncentered/${highestMasteryID}/${highestMasteryID}000.jpg`;
  const { data } = useDominantColor(imageSrc);
  const color = shiftColor(data);

  return (
    <BackgroundSummoner color={color} imageSrc={imageSrc}>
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
            <Matches matches={matches} user={userName} color={color} />
          </div>
        </div>
      </div>
    </BackgroundSummoner>
  );
}
