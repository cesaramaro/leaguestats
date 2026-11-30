import Avatar from "@/components/atoms/avatar";
import GlassCard from "@/components/atoms/glass-card";
import { cx } from "@/lib/cx";
import { winRate } from "@/lib/format";
import type { Teammate } from "@/lib/riot/profile-stats";

const OVERLINE = "font-sans text-overline uppercase text-ink-faint";

interface TeammatesProps {
  players: Teammate[];
  /** What the numbers cover ("last 10 games"). */
  caption: string;
  limit?: number;
}

/** Who the player queues with: everyone on their team in two or more of these games, with the record together. */
const Teammates = ({ players, caption, limit = 4 }: TeammatesProps) => (
  <GlassCard as="section" aria-label="Played with" className="flex-col gap-4">
    <div className="flex items-baseline justify-between">
      <h2 className={`m-0 ${OVERLINE}`}>Played with</h2>
      <span className="font-mono text-data-sm text-ink-faint">{caption}</span>
    </div>
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {players.slice(0, limit).map((m) => {
        const games = m.wins + m.losses;
        const wr = winRate(m.wins, m.losses);
        return (
          <li key={m.puuid} className="grid grid-cols-[32px_1fr_auto_40px] items-center gap-3">
            <Avatar name={m.gameName} size={32} frame={false} />
            <div className="flex min-w-0 flex-col gap-px">
              <b
                translate="no"
                className="overflow-hidden text-sm leading-[18px] font-semibold text-ellipsis whitespace-nowrap"
              >
                {m.gameName}
                {m.tagLine ? (
                  <span className="ml-1 font-mono text-[11px] font-medium text-ink-faint">#{m.tagLine}</span>
                ) : null}
              </b>
              <span className="font-mono text-data-sm text-ink-faint">{games} games</span>
            </div>
            <span className="font-mono text-data tabular-nums">
              <b className="font-semibold text-champ">{m.wins}W</b>{" "}
              <b className="font-semibold text-ink-faint">{m.losses}L</b>
            </span>
            <b
              className={cx(
                "text-right font-display text-base leading-[18px] font-extrabold tabular-nums font-narrow",
                wr >= 50 ? "text-champ" : "text-ink-faint",
              )}
            >
              {wr}%
            </b>
          </li>
        );
      })}
    </ol>
  </GlassCard>
);

export default Teammates;
