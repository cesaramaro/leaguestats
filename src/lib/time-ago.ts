/**
 * How long ago something happened, the way players say it: "5 mins ago", "2 hours ago", "3 days ago".
 * Hours round to the nearest one.
 *
 * @param time - when it happened (ms since the epoch)
 * @param now - the moment to measure from, so the server and the browser can agree on one
 */
export function timeAgo(time: number, now: number): string {
  const elapsed = Math.max(0, now - time);
  const minutes = Math.floor((elapsed / 60_000) % 60);
  const hours = Math.floor(elapsed / 3_600_000);
  if (hours >= 24) {
    const days = Math.floor(hours / 24);
    return `${days} ${days > 1 ? "days" : "day"} ago`;
  }
  if (hours === 0) {
    return `${minutes} mins ago`;
  }
  const rounded = minutes > 30 ? hours + 1 : hours;
  return `${rounded} ${rounded > 1 ? "hours" : "hour"} ago`;
}
