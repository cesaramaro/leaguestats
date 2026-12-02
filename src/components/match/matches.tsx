import type { Match as MatchData } from "@/lib/riot/types";
import Match from "./match";
import Error from "./error";

interface MatchesProps {
  matches: MatchData[];
  puuid: string;
  color?: string;
}

const Matches = ({ matches, puuid, color }: MatchesProps) => {
  if (matches.length === 0) {
    return (
      <div>
        <Error color={color} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {matches.map((match) => (
        <Match key={match.metadata.matchId} match={match} puuid={puuid} color={color} />
      ))}
    </div>
  );
};

export default Matches;
