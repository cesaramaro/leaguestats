import Image from "next/image";
import GlassCard from "@/components/atoms/glass-card";
import RelativeTime from "@/components/atoms/relative-time";
import Tooltip from "@/components/atoms/tooltip";
import KDA from "@/components/molecules/kda";
import StatList from "@/components/molecules/stat-list";
import { cx } from "@/lib/cx";
import { championSplash, itemIcon } from "@/lib/ddragon/urls";
import type { MatchSummary, PlayerSummary } from "@/lib/riot/match-summary";
import { queueName, resultOf } from "@/lib/riot/profile-stats";

/** Results read by shape: a filled champ W, a hollow L whose art drains to grey, a hatched R. */
const OUTCOME = {
  W: {
    word: "Victory",
    rail: "bg-champ/20",
    letter: "text-champ",
    art: "",
  },
  L: {
    word: "Defeat",
    rail: "bg-transparent shadow-[inset_-1px_0_0_var(--line)]",
    letter: "text-transparent [-webkit-text-stroke:1.5px_var(--ink-muted)]",
    art: "grayscale-[.9] brightness-[.78] group-hover:grayscale-[.4] group-hover:brightness-90",
  },
  R: {
    word: "Remake",
    rail: "hatch",
    letter: "text-transparent [-webkit-text-stroke:1.5px_var(--ink-faint)]",
    art: "grayscale brightness-[.6]",
  },
} as const;

const GRID =
  "grid grid-cols-[48px_88px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 @2xl:min-h-[96px] @2xl:grid-cols-[60px_128px_minmax(150px,1fr)_105px_212px] @2xl:gap-x-5";

const VERDICT = {
  nerf: {
    text: "nerf this.",
    hint: "nerf this.: a standout game, with the most damage and the best KDA on the team.",
    className: "-rotate-2 bg-champ text-champ-ink",
  },
  buff: {
    text: "buff me.",
    hint: "buff me.: played well (top two on the team for damage and KDA) and still lost.",
    className: "text-ink shadow-[inset_0_0_0_1.5px_var(--ink-muted)]",
  },
} as const;

interface ItemsProps {
  items: PlayerSummary["items"];
  version: string;
}

/** Seven well slots, the trinket round; empty slots stay as wells. */
const Items = ({ items, version }: ItemsProps) => (
  <ul
    aria-label="Items"
    className="col-span-2 col-start-2 row-start-2 m-0 grid list-none grid-cols-[repeat(7,24px)] gap-[3px] p-0 @2xl:col-span-1 @2xl:col-start-auto @2xl:row-start-auto @2xl:grid-cols-[repeat(4,24px)]"
  >
    {items.map((id, n) => (
      <li
        // Slots are positions: the same item can sit in two of them.
        key={n}
        className={cx(
          "relative block size-6 overflow-hidden bg-well shadow-[inset_0_0_0_1px_var(--line)]",
          n === 6 ? "rounded-full" : "rounded-sm",
        )}
      >
        {id ? <Image src={itemIcon(version, id)} alt="" fill sizes="24px" className="object-cover" /> : null}
      </li>
    ))}
  </ul>
);

interface MatchCardProps {
  match: MatchSummary & { player: PlayerSummary };
  /** The champion played, as a hex color: the card is tinted by it. */
  tint?: string;
  version: string;
  /** The server's "now", for "2 hours ago". */
  now: number;
}

/**
 * One game, read left to right: the result, the champion's art, the K/D/A (with a rare verdict),
 * the build and the numbers. Each card is tinted by the champion played in it. Below `@2xl` it
 * restacks to rail | art + main, with the items and stats underneath.
 */
const MatchCard = ({ match, tint, version, now }: MatchCardProps) => {
  const { player } = match;
  const result = resultOf(match);
  const outcome = OUTCOME[result];
  const minutes = match.duration / 60;
  const verdict = match.verdict ? VERDICT[match.verdict] : null;
  return (
    <GlassCard
      as="article"
      flush
      tint={tint}
      aria-label={`${outcome.word} as ${player.championName}`}
      className="group @container w-full flex-col overflow-hidden"
    >
      <div className={GRID}>
        <div
          className={cx(
            "row-span-3 flex flex-col items-center justify-center gap-1 self-stretch @2xl:row-span-1",
            outcome.rail,
          )}
        >
          <b
            aria-hidden
            className={cx("font-display text-[22px] leading-[22px] font-black @2xl:text-result", outcome.letter)}
          >
            {result}
          </b>
          <span className="font-mono text-[11px] leading-[14px] text-ink-faint">
            {Math.floor(minutes)}:{String(match.duration % 60).padStart(2, "0")}
          </span>
        </div>
        <div className="relative -ml-3 h-[76px] self-start overflow-hidden bg-well mask-slice @2xl:-ml-5 @2xl:h-auto @2xl:self-stretch">
          <Image
            src={championSplash(player.championKey)}
            alt=""
            fill
            sizes="256px"
            className={cx(
              "origin-[50%_30%] scale-[2.2] object-cover object-[50%_30%] transition-[transform,filter] duration-300 group-hover:scale-[2.35]",
              outcome.art,
            )}
          />
          <div className="absolute top-2 left-2 flex flex-row gap-1 @2xl:top-2.5 @2xl:left-2.5 @2xl:flex-col">
            {player.spells.map((spell, n) => (
              <span
                // D and F: the order is the meaning.
                key={n}
                className="relative block size-[22px] overflow-hidden rounded-sm bg-well shadow-[0_0_0_1.5px_var(--ground)]"
              >
                <Image src={`/images/spell/summoner${spell}.png`} alt="" fill sizes="22px" />
              </span>
            ))}
          </div>
          <span className="absolute bottom-[7px] left-2 inline-flex items-center gap-1.5 font-display text-[11px] leading-none font-extrabold [text-shadow:0_1px_8px_rgba(0,0,0,.9)] font-wide @2xl:bottom-[9px] @2xl:left-2.5 @2xl:text-[13px]">
            {player.championName}
            <i className="bg-champ px-1 py-0.5 font-mono text-[10px] leading-none font-semibold text-champ-ink not-italic">
              <span className="sr-only">Level </span>
              {player.champLevel}
            </i>
          </span>
        </div>
        <div className="flex min-w-0 flex-col gap-1 py-3">
          <p className="m-0 flex gap-2 overflow-hidden text-xs font-semibold whitespace-nowrap text-ink-muted">
            <span>{queueName(match)}</span>
            <span className="font-medium text-ink-faint">
              · <RelativeTime time={match.endedAt} now={now} />
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <KDA kills={player.kills} deaths={player.deaths} assists={player.assists} />
            {verdict ? (
              <Tooltip label={verdict.hint} plain>
                <span
                  className={cx(
                    "chamfer inline-flex h-5 items-center px-[7px] font-display text-xs leading-none font-black tracking-[-.03em] whitespace-nowrap cut-xs font-expanded",
                    verdict.className,
                  )}
                >
                  {verdict.text}
                </span>
              </Tooltip>
            ) : null}
          </div>
        </div>
        <Items items={player.items} version={version} />
        <StatList
          cs={player.cs}
          minutes={minutes}
          gold={player.gold}
          damage={player.damage}
          kp={player.kp}
          layout="grid"
          className="col-span-2 col-start-2 row-start-3 pb-3 @2xl:col-span-1 @2xl:col-start-auto @2xl:row-start-auto @2xl:pb-0"
        />
      </div>
    </GlassCard>
  );
};

export default MatchCard;
