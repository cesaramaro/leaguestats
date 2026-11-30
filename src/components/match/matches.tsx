import type { MatchSummary } from "@/lib/riot/match-summary";
import Match from "./match";
import Error from "./error";

const Matches = ({ matches, color }: { matches: MatchSummary[]; color?: string }) => {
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
        <Match key={match.id} match={match} color={color} />
      ))}
    </div>
  );
};

export default Matches;
