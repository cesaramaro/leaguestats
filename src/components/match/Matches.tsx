import type { Match as MatchData } from "@/lib/riot/types";
import Match from "./Match";
import Error from "./Error";

export default function Matches({ matches, puuid, color }: { matches: MatchData[]; puuid: string; color?: string }) {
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
}
