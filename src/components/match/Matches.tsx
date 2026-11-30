import type { Match as MatchData } from "@/lib/riot/types";
import Match from "./Match";
import Error from "./Error";

export default function Matches({ matches, user, color }: { matches: MatchData[]; user: string; color?: string }) {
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
        <Match key={match.metadata.matchId} match={match} user={user} color={color} />
      ))}
    </div>
  );
}
