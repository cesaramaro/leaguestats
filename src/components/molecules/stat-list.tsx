import Icon, { type IconName } from "@/components/atoms/icon";
import { cx } from "@/lib/cx";
import { compact } from "@/lib/format";

interface StatListProps {
  /** Creep score. */
  cs: number;
  /** Game length, for CS per minute. */
  minutes: number;
  gold: number;
  damage: number;
  /** Kill participation, 0–100; null when the team had no kills. */
  kp: number | null;
  /** One wrapping row instead of a column. */
  inline?: boolean;
  /** Two columns (match rows). */
  layout?: "stack" | "grid";
  className?: string;
}

/** A match's numbers in Geist Mono, each with its icon and stat color: `212 (6.8) cs`, `14.8k gold`. */
const StatList = ({ cs, minutes, gold, damage, kp, inline = false, layout = "stack", className }: StatListProps) => {
  const perMinute = minutes > 0 ? ` (${(cs / minutes).toFixed(1)})` : "";
  const rows: [string, IconName, string][] = [
    ["text-stat-cs", "minion", `${compact(cs)}${perMinute} cs`],
    ["text-stat-gold", "gold", `${compact(gold)} gold`],
    ["text-stat-dmg", "damage", `${compact(damage)} dmg`],
    ["text-stat-kp", "kp", `${kp === null ? "–" : Math.round(kp)}% kp`],
  ];
  return (
    <ul
      className={cx(
        "m-0 list-none p-0 font-mono text-data",
        inline
          ? "flex flex-row flex-wrap gap-x-4 gap-y-1"
          : layout === "grid"
            ? "grid grid-cols-[auto_auto] justify-start gap-x-4 gap-y-1.5"
            : "flex flex-col gap-1",
        className,
      )}
    >
      {rows.map(([color, icon, text]) => (
        <li key={icon} className={cx("flex items-center gap-1.5 whitespace-nowrap", color)}>
          <Icon name={icon} size={11} />
          {text}
        </li>
      ))}
    </ul>
  );
};

export default StatList;
