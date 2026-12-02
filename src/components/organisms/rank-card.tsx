import Image from "next/image";
import GlassCard from "@/components/atoms/glass-card";
import Meter from "@/components/atoms/meter";
import Tooltip from "@/components/atoms/tooltip";
import { cx } from "@/lib/cx";
import { winRate } from "@/lib/format";
import { emblemFor, flexQueue, nextDivision, rankName, soloQueue } from "@/lib/riot/profile-stats";
import type { LeagueEntry } from "@/lib/riot/types";

const OVERLINE = "font-sans text-overline uppercase text-ink-faint";

interface MinorQueueProps {
  label: string;
  entry: LeagueEntry;
}

/** Flex, under the main queue: a small emblem, the tier, and LP with win rate on the right. */
const MinorQueue = ({ label, entry }: MinorQueueProps) => {
  const games = entry.wins + entry.losses;
  return (
    <div className="grid grid-cols-[32px_1fr_auto] items-center gap-x-3 pt-4 shadow-[inset_0_1px_0_var(--line)]">
      <Image src={emblemFor(entry.tier)} alt="" width={32} height={32} className="size-8 object-contain" />
      <div className="flex flex-col">
        <span className={OVERLINE}>{label}</span>
        <b className="text-sm leading-[18px] font-bold">{rankName(entry)}</b>
      </div>
      <span className="flex flex-col items-end font-mono text-data-sm text-ink-faint">
        <b className="font-mono text-data font-semibold text-ink">{entry.leaguePoints} LP</b>
        <span>
          {winRate(entry.wins, entry.losses)}% · {games} {games === 1 ? "game" : "games"}
        </span>
      </span>
    </div>
  );
};

interface RankCardProps {
  ranked: LeagueEntry[];
}

/**
 * Ranked standing: Solo/Duo large (found by its queue, never by position), Flex as a row under it.
 * Unranked players get a dimmed emblem and "Play ranked to get placed".
 */
const RankCard = ({ ranked }: RankCardProps) => {
  const solo = soloQueue(ranked);
  const flex = flexQueue(ranked);
  const tier = solo ? rankName(solo) : "Unranked";
  const next = solo ? nextDivision(solo) : null;
  const wr = solo ? winRate(solo.wins, solo.losses) : 0;
  const games = solo ? solo.wins + solo.losses : 0;
  return (
    <GlassCard as="section" aria-label="Rank" className="flex-col gap-4">
      <div className="flex items-center gap-4">
        <div className="chamfer grid size-[88px] shrink-0 place-items-center bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--champ)_26%,transparent),transparent),var(--fill)] cut-lg">
          <Image
            src={emblemFor(solo?.tier)}
            alt={`${tier} emblem`}
            width={104}
            height={104}
            className={cx(
              "size-[118%] max-w-none object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,.5)]",
              !solo && "opacity-50 grayscale-[.6]",
            )}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className={`m-0 ${OVERLINE}`}>Ranked Solo/Duo</h2>
          <p className="mt-0.5 mb-0 font-display text-[32px] leading-8 font-extrabold tracking-[-.01em] font-narrow">
            {tier}
          </p>
          <p className="m-0 font-mono text-data text-ink-muted">
            {solo ? (
              <>
                <b className="font-semibold text-champ">{solo.leaguePoints}</b> LP
              </>
            ) : (
              "Play ranked to get placed"
            )}
          </p>
        </div>
      </div>
      {solo && next ? (
        <div className="flex flex-col gap-1.5">
          <Meter
            value={solo.leaguePoints}
            tone="champ"
            className="h-1.5"
            label={`${solo.leaguePoints} of 100 LP to ${next}`}
          />
          <div className="flex justify-between font-mono text-data-sm text-ink-faint">
            <span>{tier}</span>
            <span>
              {Math.max(0, 100 - solo.leaguePoints)} LP to {next}
            </span>
          </div>
        </div>
      ) : null}
      {solo && games > 0 ? (
        <div className="grid grid-cols-[auto_1fr_auto] items-center gap-3 font-mono text-data">
          <span>
            <b className="font-semibold text-champ">{solo.wins}W</b>{" "}
            <b className="font-semibold text-ink-faint">{solo.losses}L</b>
          </span>
          <Meter value={wr} label={`${wr}% win rate`} />
          <Tooltip label="Win rate: the share of this season's Solo/Duo games you won." align="end" plain>
            <b className="font-display text-base leading-[18px] font-extrabold font-narrow">{wr}%</b>
          </Tooltip>
        </div>
      ) : null}
      {flex ? <MinorQueue label="Ranked Flex" entry={flex} /> : null}
    </GlassCard>
  );
};

export default RankCard;
