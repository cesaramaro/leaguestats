import Card from "@/components/ui/card";
import { findParticipant } from "@/lib/riot/participant";
import type { Match as MatchData } from "@/lib/riot/types";
import ItemSet from "./item-set";
import ChampionIcon from "./champion-icon";
import Spells from "./spells";
import KDA from "./kda";
import Stats from "./stats";
import Time from "./time";
import Error from "./error";

interface MatchProps {
  match: MatchData;
  puuid: string;
  color?: string;
}

const Match = ({ match, puuid, color }: MatchProps) => {
  const player = findParticipant(match, puuid);
  if (!player) {
    return (
      <div>
        <Error color={color} />
      </div>
    );
  }
  const outcome = player.win ? "victory" : "defeat";

  return (
    <Card
      className="flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-3 w-full md:h-150 md:w-700 center md:gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl"
      color={color}
      outcome={outcome}
    >
      {/* Champion icon and level */}
      <ChampionIcon player={player} color={color} />

      {/* Summoner spells and runes */}
      <Spells player={player} />

      <KDA player={player} gameMode={match.info.gameMode} />

      {/* On phones the items, stats and time start a second row. */}

      <div className="basis-full md:hidden" />

      <ItemSet player={player} color={color} />

      <Stats player={player} />

      {/* Game duration and time ago */}
      <Time match={match} />
    </Card>
  );
};

export default Match;
