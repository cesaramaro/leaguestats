import Avatar from "@/components/ui/avatar";
import CardHeading from "@/components/ui/card-heading";
import GlassCard from "@/components/ui/glass-card";
import Meter from "@/components/ui/meter";
import Tooltip from "@/components/ui/tooltip";
import { NUMBER_CLASSES, WinRate } from "@/components/ui/win-loss";
import { cx } from "@/lib/cx";
import { championIcon } from "@/lib/ddragon/urls";
import { plural, winRate } from "@/lib/format";
import type { ChampionStats } from "@/lib/riot/profile-stats";

const GRID_CLASSES = "grid grid-cols-[36px_1fr_64px_36px] items-center gap-3";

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
  <GlassCard as="section" aria-label="Champions" className="gap-4">
    <CardHeading title="Champions" caption={caption} />
    <div aria-hidden className={cx(GRID_CLASSES, "-mt-1 -mb-1.5 font-sans text-overline/3.5 uppercase")}>
      <span />
      <span />
      <span className="text-right text-ink-faint">Win</span>
      <span className="text-right text-ink-faint">KDA</span>
    </div>
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {champions.slice(0, limit).map((c, n) => {
        const wr = winRate(c.wins, c.losses);
        return (
          <li key={c.championId} className={GRID_CLASSES}>
            <Avatar src={championIcon(version, c.key)} name={c.name} size={36} frame={n === 0} />
            <div className="flex min-w-0 flex-col gap-px">
              <b className="truncate text-sm/4.5 font-semibold">{c.name}</b>
              <span className="font-mono text-data-sm text-ink-faint">{plural(c.wins + c.losses, "game")}</span>
            </div>
            <div className="flex flex-col items-end gap-1">
              <WinRate value={wr} />
              <Meter value={wr} className="h-0.75! w-full" label={`${c.name}: ${wr}% win rate`} />
            </div>
            <Tooltip label="KDA: kills plus assists for each death, over these games." align="end" plain>
              <b className={cx(NUMBER_CLASSES, "text-right")}>{c.kda}</b>
            </Tooltip>
          </li>
        );
      })}
    </ol>
  </GlassCard>
);

export default ChampionList;
