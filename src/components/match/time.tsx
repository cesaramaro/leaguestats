import ClockIcon from "@/assets/icons/clock-icon.svg";
import type { MatchSummary } from "@/lib/riot/match-summary";

interface TimeProps {
  match?: MatchSummary;
}

const Time = ({ match }: TimeProps) => {
  if (!match) {
    return <div className="flex flex-col place-items-center text-sm flex-1 md:flex-initial md:w-1/6 gap-1" />;
  }
  const { duration: gameDuration } = match;
  const duration = `${Math.floor(gameDuration / 60)}m ${String(gameDuration % 60).padStart(2, "0")}s`;
  const timeAgo = getTimeAgo(match.endedAt);

  return (
    <div className="flex flex-col place-items-center text-sm flex-1 md:flex-initial md:w-1/6 gap-1">
      <div className="w-30">
        <ClockIcon height="100%" />
      </div>
      <p className="flex">{duration}</p>
      {/* "x mins ago" depends on when it renders, so the server and client copies can differ. */}
      <p className="flex text-xs" suppressHydrationWarning>
        {timeAgo}
      </p>
    </div>
  );
};

export default Time;

function getTimeAgo(gameEnd: number): string {
  const timems = Date.now() - gameEnd;
  const minutes = Math.floor((timems / 1000 / 60) % 60);
  const hours = Math.floor(timems / 1000 / 60 / 60);

  let readableTime = "";
  if (hours >= 24) {
    const tempHours = Math.floor(hours / 24);
    readableTime = `${tempHours} ${tempHours > 1 ? "days" : "day"} ago`;
  } else if (hours === 0) {
    readableTime = `${minutes} mins ago`;
  } else {
    readableTime = `${minutes > 30 ? hours + 1 : hours} ${hours > 1 || minutes > 30 ? "hours" : "hour"} ago`;
  }
  return readableTime;
}
