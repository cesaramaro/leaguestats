/** Numbers the way players read them: `950`, `14.8k`, `186k`, `1.2M`. */
export function compact(n: number): string {
  // Each step starts where the one below would round up into the next ("100.0k", "1000k").
  if (n >= 999_500) {
    return `${(n / 1_000_000).toFixed(1)}M`;
  }
  if (n >= 99_950) {
    return `${Math.round(n / 1000)}k`;
  }
  if (n >= 1000) {
    return `${(n / 1000).toFixed(1)}k`;
  }
  return String(n);
}

/** (kills + assists) / deaths to one decimal, or "Perfect" without a death. */
export function kdaRatio(kills: number, deaths: number, assists: number): string {
  return deaths === 0 ? "Perfect" : ((kills + assists) / deaths).toFixed(1);
}

/** A count with its noun: "1 game", "3 games". */
export function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

/** Win rate as a whole percentage; 0 with no games. */
export function winRate(wins: number, losses: number): number {
  const games = wins + losses;
  return games ? Math.round((wins / games) * 100) : 0;
}
