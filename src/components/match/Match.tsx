import Card from "@/components/ui/Card";
import { findParticipant } from "@/lib/riot/participant";
import type { Match as MatchData } from "@/lib/riot/types";
import ItemSet from "./ItemSet";
import ChampionIcon from "./ChampionIcon";
import Spells from "./Spells";
import KDA from "./KDA";
import Stats from "./Stats";
import Time from "./Time";
import Error from "./Error";

export default function Match({ match, puuid, color }: { match: MatchData; puuid: string; color?: string }) {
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
      className="flex h-150 w-700 center gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl"
      color={color}
      outcome={outcome}
    >
      {/* Champion icon and level */}
      <ChampionIcon player={player} color={color} />

      {/* Summoner spells and runes */}
      <Spells player={player} />

      <KDA player={player} gameMode={match.info.gameMode} />

      <ItemSet player={player} color={color} />

      <Stats player={player} />

      {/* Game duration and time ago */}
      <Time match={match} />
    </Card>
  );
}
