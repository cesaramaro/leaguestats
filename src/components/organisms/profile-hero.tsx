import { Fragment, type ReactNode } from "react";
import Avatar from "@/components/atoms/avatar";
import Chip from "@/components/atoms/chip";
import StatStrip, { type StatItem } from "@/components/molecules/stat-strip";

interface ProfileHeroProps {
  name: string;
  tag: string;
  region: string;
  level: number;
  /** The profile icon. */
  iconSrc: string;
  /** The champion whose art and tint are on the page ("Ahri"), named in champ as "Ahri main". */
  main?: string;
  /** When the data was read ("Updated 4 mins ago"). */
  updated?: ReactNode;
  /** The answer first: rank, win rate and form. */
  stats: StatItem[];
  /** The page's one champ action (Refresh). */
  action?: ReactNode;
}

/**
 * Who this is, set like a broadcast lower third straight on the splash, not in a card: the portrait,
 * the name in Archivo Expanded, a mono meta line, and the StatStrip under it. It responds to its own
 * width: below `@2xl` the portrait is 72px and the name 30px (40px from `@lg`, 56px from `@4xl`).
 */
const ProfileHero = ({ name, tag, region, level, iconSrc, main, updated, stats, action }: ProfileHeroProps) => {
  const meta: ReactNode[] = [
    <Chip key="region">{region}</Chip>,
    <span key="level" className="whitespace-nowrap">
      Level {level}
    </span>,
    main ? (
      <span key="main" className="whitespace-nowrap text-champ">
        {main} main
      </span>
    ) : null,
    updated ? (
      <span key="updated" className="whitespace-nowrap">
        {updated}
      </span>
    ) : null,
  ].filter(Boolean);
  return (
    <section aria-label="Player" className="@container">
      <div className="flex flex-col gap-4 text-ink @2xl:gap-5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-4 gap-y-3 @2xl:flex @2xl:gap-6 @2xl:pt-8">
          <div className="row-span-2 size-[72px] self-center [--acut:10px] @2xl:size-[104px] @2xl:self-end @2xl:[--acut:16px]">
            <Avatar src={iconSrc} name={`${name}'s icon`} level={level} size="fluid" />
          </div>
          <div className="flex min-w-0 flex-col gap-2 @2xl:flex-1 @2xl:gap-3 @2xl:pb-1">
            <h1
              translate="no"
              className="m-0 overflow-hidden font-display text-[30px] leading-[.95] font-black tracking-[-.03em] text-ellipsis whitespace-nowrap text-shadow-art font-expanded @lg:text-[40px] @4xl:text-hero"
            >
              {name}{" "}
              <span className="align-[.55em] font-mono text-[.36em] font-medium tracking-normal text-ink-muted">
                #{tag}
              </span>
            </h1>
            <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1.5 font-mono text-[11px] text-ink-muted text-shadow-art @2xl:gap-x-3 @2xl:text-xs">
              {meta.map((item, n) => (
                // The meta line's order is fixed; its items have no identity of their own.
                <Fragment key={n}>
                  {n > 0 ? (
                    <span aria-hidden className="text-ink-faint">
                      /
                    </span>
                  ) : null}
                  {item}
                </Fragment>
              ))}
            </p>
          </div>
          {action ? <div className="self-start justify-self-start @2xl:mb-1 @2xl:self-end">{action}</div> : null}
        </div>
        <StatStrip items={stats} />
      </div>
    </section>
  );
};

export default ProfileHero;
