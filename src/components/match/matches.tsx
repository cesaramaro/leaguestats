import type { MatchSummary } from "@/lib/riot/match-summary";
import Match from "./match";
import Error from "./error";

interface MatchesProps {
  matches: MatchSummary[];
  version?: string;
  now: number;
}

const Matches = ({ matches, version, now }: MatchesProps) => {
  if (matches.length === 0) {
    return (
      <div>
        <Error />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {matches.map((match) => (
        <Match key={match.id} match={match} version={version} now={now} />
      ))}
    </div>
  );
};

export default Matches;
