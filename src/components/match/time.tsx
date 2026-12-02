import ClockIcon from "@/assets/icons/clock-icon.svg";
import RelativeTime from "@/components/atoms/relative-time";
import type { MatchSummary } from "@/lib/riot/match-summary";

interface TimeProps {
  match: MatchSummary;
  now: number;
}

/**
 * @param now - when the page rendered on the server, so "x mins ago" reads the same before and
 * after hydration
 */
const Time = ({ match, now }: TimeProps) => {
  const { duration: gameDuration } = match;
  const duration = `${Math.floor(gameDuration / 60)}m ${String(gameDuration % 60).padStart(2, "0")}s`;

  return (
    <div className="flex flex-col place-items-center text-sm flex-1 md:flex-initial md:w-1/6 gap-1">
      <div className="w-8">
        <ClockIcon height="100%" />
      </div>
      <p className="flex">{duration}</p>
      <RelativeTime time={match.endedAt} now={now} className="flex text-xs" />
    </div>
  );
};

export default Time;
