import { cx } from "@/lib/cx";

/** A big number in a list row: win rate, KDA. */
export const NUMBER_CLASSES = "font-display text-base/4.5 font-extrabold tabular-nums font-narrow";

interface WinLossProps {
  wins: number;
  losses: number;
}

/** A record: "7W 3L", the wins in champ. */
const WinLoss = ({ wins, losses }: WinLossProps) => (
  <>
    <b className="font-semibold text-champ">{wins}W</b> <b className="font-semibold text-ink-faint">{losses}L</b>
  </>
);

interface WinRateProps {
  /** A whole percentage. */
  value: number;
  className?: string;
}

/** A win rate as a list row's number: champ from 50% up, faint below. */
export const WinRate = ({ value, className }: WinRateProps) => (
  <b className={cx(NUMBER_CLASSES, value >= 50 ? "text-champ" : "text-ink-faint", className)}>{value}%</b>
);

export default WinLoss;
