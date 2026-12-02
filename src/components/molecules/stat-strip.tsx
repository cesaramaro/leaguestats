import Image from "next/image";
import Tooltip from "@/components/atoms/tooltip";
import { cx } from "@/lib/cx";

export interface StatItem {
  label: string;
  value: string;
  /** Context under the number ("top 32% of plat", "79 LP to Plat I"). */
  sub?: string;
  /** Explains the label in a tooltip, for terms a newer player might not know. */
  hint?: string;
  /** A small image before the value (a rank emblem). */
  media?: string;
  /** `win` and `champ` color the value champ; `loss` mutes it. */
  tone?: "win" | "loss" | "champ";
}

const TONE: Record<NonNullable<StatItem["tone"]>, string> = {
  win: "text-champ",
  loss: "text-ink-faint",
  champ: "text-champ",
};

const LABEL = "font-sans text-overline uppercase text-ink-faint";

interface StatStripProps {
  items: StatItem[];
  className?: string;
}

/**
 * The answer first: rank, win rate and form in one strip of big condensed numbers. Two columns in a
 * narrow container, three from `@xl`, five from `@3xl`.
 */
const StatStrip = ({ items, className }: StatStripProps) => (
  <div className={cx("@container", className)}>
    <dl className="glass-plain lit-edge relative m-0 grid grid-cols-2 rounded-lg shadow-card @xl:grid-cols-3 @3xl:grid-cols-5">
      {items.map((item, n) => (
        <div
          key={item.label}
          className={cx(
            "flex min-w-0 flex-col gap-1 px-4 py-3 shadow-[inset_-1px_-1px_0_var(--line)] @3xl:px-5 @3xl:py-4",
            n === 4 && items.length === 5 && "col-span-2 @xl:col-span-1",
          )}
        >
          <dt className="self-start">
            {item.hint ? (
              <Tooltip label={item.hint} align={n >= items.length - 2 ? "end" : "start"}>
                <span className={LABEL}>{item.label}</span>
              </Tooltip>
            ) : (
              <span className={LABEL}>{item.label}</span>
            )}
          </dt>
          <dd className="m-0 flex flex-col gap-1">
            <span
              className={cx(
                "flex items-center gap-2 font-display text-2xl leading-[26px] font-extrabold tracking-[-.01em] whitespace-nowrap font-condensed @3xl:text-numeral",
                item.tone ? TONE[item.tone] : "text-ink",
              )}
            >
              {item.media ? (
                <Image
                  src={item.media}
                  alt=""
                  width={34}
                  height={34}
                  className="-my-1 size-[30px] object-contain @3xl:size-[34px]"
                />
              ) : null}
              {item.value}
            </span>
            {item.sub ? (
              <span className="overflow-hidden font-mono text-data-sm text-ellipsis whitespace-nowrap text-ink-faint">
                {item.sub}
              </span>
            ) : null}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

export default StatStrip;
