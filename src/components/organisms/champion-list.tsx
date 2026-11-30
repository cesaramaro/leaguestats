import Avatar from "@/components/atoms/avatar";
import GlassCard from "@/components/atoms/glass-card";
import Meter from "@/components/atoms/meter";
import Tooltip from "@/components/atoms/tooltip";
import { cx } from "@/lib/cx";
import { championIcon } from "@/lib/ddragon/urls";
import { winRate } from "@/lib/format";
import type { ChampionStats } from "@/lib/riot/profile-stats";

const OVERLINE = "font-sans text-overline uppercase text-ink-faint";
const GRID = "grid grid-cols-[36px_1fr_64px_36px] items-center gap-3";
const NUMBER = "font-display text-base leading-[18px] font-extrabold tabular-nums font-narrow";

interface ChampionListProps {
  champions: ChampionStats[];
  /** Data Dragon patch, for the champion squares. */
  version: string;
  /** What the numbers cover ("last 10 games"). */
  caption: string;
  /** How many to show. */
  limit?: number;
}

/** The champions played most, each with games, win rate and KDA. The most played has the champ frame. */
const ChampionList = ({ champions, version, caption, limit = 5 }: ChampionListProps) => (
  <GlassCard as="section" aria-label="Champions" className="flex-col gap-4">
    <div className="flex items-baseline justify-between">
      <h2 className={`m-0 ${OVERLINE}`}>Champions</h2>
      <span className="font-mono text-data-sm text-ink-faint">{caption}</span>
    </div>
    <div
      aria-hidden
      className={cx(
        GRID,
        "-mt-1 -mb-1.5 font-sans text-[10px] leading-[14px] font-semibold tracking-[.12em] uppercase",
      )}
    >
      <span />
      <span />
      <span className="text-right text-ink-faint">Win</span>
      <span className="text-right text-ink-faint">KDA</span>
    </div>
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {champions.slice(0, limit).map((c, n) => {
        const games = c.wins + c.losses;
        const wr = winRate(c.wins, c.losses);
        return (
          <li key={c.championId} className={GRID}>
            <Avatar src={championIcon(version, c.key)} name={c.name} size={36} frame={n === 0} />
            <div className="flex min-w-0 flex-col gap-px">
              <b className="overflow-hidden text-sm leading-[18px] font-semibold text-ellipsis whitespace-nowrap">
                {c.name}
              </b>
              <span className="font-mono text-data-sm text-ink-faint">
                {games} {games === 1 ? "game" : "games"}
              </span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <b className={cx(NUMBER, wr >= 50 ? "text-champ" : "text-ink-faint")}>{wr}%</b>
              <Meter value={wr} className="h-[3px]! w-full" label={`${c.name}: ${wr}% win rate`} />
            </div>
            <Tooltip label="KDA: kills plus assists for each death, over these games." align="end" plain>
              <b className={cx(NUMBER, "text-right")}>{Number.isFinite(c.kda) ? c.kda.toFixed(1) : "Perfect"}</b>
            </Tooltip>
          </li>
        );
      })}
    </ol>
  </GlassCard>
);

export default ChampionList;
