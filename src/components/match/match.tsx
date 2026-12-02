import Card from "@/components/ui/card";
import type { MatchSummary } from "@/lib/riot/match-summary";
import ItemSet from "./item-set";
import ChampionIcon from "./champion-icon";
import Spells from "./spells";
import KDA from "./kda";
import Stats from "./stats";
import Time from "./time";
import Error from "./error";

interface MatchProps {
  match: MatchSummary;
  version?: string;
  now: number;
}

const Match = ({ match, version, now }: MatchProps) => {
  const { player } = match;
  if (!player) {
    return (
      <div>
        <Error />
      </div>
    );
  }
  const outcome = player.win ? "victory" : "defeat";

  return (
    <Card
      className="flex h-[9.375rem] w-[43.75rem] center gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl"
      outcome={outcome}
    >
      {/* Champion icon and level */}
      <ChampionIcon player={player} version={version} />

      {/* Summoner spells and runes */}
      <Spells player={player} />

      <KDA player={player} gameMode={match.gameMode} />

      <ItemSet player={player} version={version} />

      <Stats player={player} />

      {/* Game duration and time ago */}
      <Time match={match} now={now} />
    </Card>
  );
};

export default Match;
