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
      className="flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-3 w-full md:h-38 md:w-175 center md:gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl"
      outcome={outcome}
    >
      {/* Champion icon and level */}
      <ChampionIcon player={player} version={version} />

      {/* Summoner spells and runes */}
      <Spells player={player} />

      <KDA player={player} gameMode={match.gameMode} />

      {/* On phones the items, stats and time start a second row. */}

      <div className="basis-full md:hidden" />

      <ItemSet player={player} version={version} />

      <Stats player={player} />

      {/* Game duration and time ago */}
      <Time match={match} now={now} />
    </Card>
  );
};

export default Match;
