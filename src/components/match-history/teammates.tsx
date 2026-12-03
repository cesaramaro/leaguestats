import Avatar from "@/components/ui/avatar";
import CardHeading from "@/components/ui/card-heading";
import GlassCard from "@/components/ui/glass-card";
import RiotIdTag from "@/components/ui/riot-id-tag";
import WinLoss, { WinRate } from "@/components/ui/win-loss";
import { plural, winRate } from "@/lib/format";
import type { Teammate } from "@/lib/riot/profile-stats";

interface TeammatesProps {
  players: Teammate[];
  /** What the numbers cover ("last 10 games"). */
  caption: string;
  limit?: number;
}

/** Who the player queues with: everyone on their team in two or more of these games, with the record together. */
const Teammates = ({ players, caption, limit = 4 }: TeammatesProps) => (
  <GlassCard as="section" aria-label="Played with" className="gap-4">
    <CardHeading title="Played with" caption={caption} />
    <ol className="m-0 flex list-none flex-col gap-3 p-0">
      {players.slice(0, limit).map((m) => {
        return (
          <li key={m.puuid} className="grid grid-cols-[32px_1fr_auto_40px] items-center gap-3">
            <Avatar name={m.gameName} size={32} frame={false} />
            <div className="flex min-w-0 flex-col gap-px">
              <b translate="no" className="truncate text-sm/4.5 font-semibold">
                {m.gameName}
                {m.tagLine ? <RiotIdTag tag={m.tagLine} className="ml-1" /> : null}
              </b>
              <span className="font-mono text-data-sm text-ink-faint">{plural(m.wins + m.losses, "game")}</span>
            </div>
            <span className="font-mono text-data tabular-nums">
              <WinLoss wins={m.wins} losses={m.losses} />
            </span>
            <WinRate value={winRate(m.wins, m.losses)} className="text-right" />
          </li>
        );
      })}
    </ol>
  </GlassCard>
);

export default Teammates;
