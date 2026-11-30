/**
 * How long ago something happened, the way players say it: "just now", "5 mins ago", "2 hours ago",
 * "3 days ago".
 * Hours round to the nearest one, and anything that rounds to 24 hours is a day.
 *
 * @param time - when it happened (ms since the epoch)
 * @param now - the moment to measure from, so the server and the browser can agree on one
 */
export function timeAgo(time: number, now: number): string {
  const minutes = Math.floor(Math.max(0, now - time) / 60_000);
  if (minutes === 0) {
    return "just now";
  }
  if (minutes < 60) {
    return `${minutes} ${minutes === 1 ? "min" : "mins"} ago`;
  }
  const hours = Math.floor(minutes / 60) + (minutes % 60 > 30 ? 1 : 0);
  if (hours < 24) {
    return `${hours} ${hours > 1 ? "hours" : "hour"} ago`;
  }
  const days = Math.max(1, Math.floor(minutes / 1440));
  return `${days} ${days > 1 ? "days" : "day"} ago`;
}
