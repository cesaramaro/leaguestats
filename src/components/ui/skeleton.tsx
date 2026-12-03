import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import GlassCard from "./glass-card";

/*
  Shimmering placeholders in the shape of what's loading. Loading UI is always these (and
  `loading.tsx`), never a component drawing a blank because a prop is missing. The shapes are hidden
  from screen readers; the bar says what's loading.
*/

const BLOCK_CLASSES = "skeleton block shrink-0 rounded-sm";

interface BlockProps {
  className?: string;
  style?: CSSProperties;
}

const Block = ({ className, style }: BlockProps) => <span className={cx(BLOCK_CLASSES, className)} style={style} />;

/** The match row's grid, so the skeleton holds the same layout as the real card. */
const MATCH_GRID_CLASSES =
  "grid grid-cols-[48px_88px_minmax(0,1fr)_36px] items-center gap-x-3 gap-y-2 @2xl:min-h-24 @2xl:grid-cols-[60px_128px_minmax(150px,1fr)_105px_212px_44px] @2xl:gap-x-5";

/** A match row. */
export const SkeletonMatch = () => (
  <GlassCard aria-hidden flush className="@container w-full overflow-hidden">
    <div className={MATCH_GRID_CLASSES}>
      <div className="row-span-3 flex flex-col items-center justify-center gap-1.5 self-stretch bg-fill @2xl:row-span-1">
        <Block style={{ width: 22, height: 24 }} />
        <Block style={{ width: 30, height: 9 }} />
      </div>
      <div className="relative -ml-3 h-19 self-start bg-fill @2xl:-ml-5 @2xl:h-auto @2xl:self-stretch" />
      <div className="flex min-w-0 flex-col gap-2 py-3">
        <Block style={{ width: "70%", height: 10 }} />
        <Block style={{ width: "55%", height: 20 }} />
      </div>
      <div className="col-span-3 col-start-2 row-start-2 grid grid-cols-[repeat(7,24px)] gap-1 @2xl:col-span-1 @2xl:col-start-auto @2xl:row-start-auto @2xl:grid-cols-[repeat(4,24px)]">
        {Array.from({ length: 7 }, (_, n) => (
          <Block key={n} className="size-6" />
        ))}
      </div>
      <div className="col-span-3 col-start-2 row-start-3 grid grid-cols-[auto_auto] justify-start gap-x-4 gap-y-2 pb-3 @2xl:col-span-1 @2xl:col-start-auto @2xl:row-start-auto @2xl:pb-0">
        {[80, 64, 70, 52].map((w) => (
          <Block key={w} style={{ width: w, height: 9 }} />
        ))}
      </div>
      <span className="col-start-4 row-start-1 mt-3 size-7 self-start @2xl:col-start-auto @2xl:row-start-auto @2xl:mt-0 @2xl:self-center" />
    </div>
  </GlassCard>
);

/** The profile hero and its stat strip. */
export const SkeletonHero = () => (
  <div aria-hidden className="@container">
    <div className="flex flex-col gap-4 @2xl:gap-5">
      <div className="flex items-end gap-4 @2xl:gap-6 @2xl:pt-8">
        <Block className="chamfer cut-lg size-18 @2xl:size-26" />
        <div className="flex flex-1 flex-col gap-3">
          <Block className="h-8 w-3/4 max-w-80 @2xl:h-11" />
          <Block style={{ width: "45%", height: 12 }} />
        </div>
      </div>
      <div className="glass-plain grid grid-cols-2 overflow-hidden rounded-lg @xl:grid-cols-3 @3xl:grid-cols-5">
        {Array.from({ length: 5 }, (_, n) => (
          <div
            key={n}
            className={cx(
              "flex flex-col gap-2 px-4 py-3 shadow-[inset_-1px_-1px_0_var(--line)] @3xl:px-5 @3xl:py-4",
              n === 4 && "col-span-2 @xl:col-span-1",
            )}
          >
            <Block style={{ width: 60, height: 9 }} />
            <Block style={{ width: 84, height: 22 }} />
          </div>
        ))}
      </div>
    </div>
  </div>
);

interface SkeletonBarProps {
  /** What's loading, for screen readers. */
  label: string;
  className?: string;
}

/** The 2px loading bar pinned to the top of a page. */
export const SkeletonBar = ({ label, className }: SkeletonBarProps) => (
  <div role="progressbar" aria-label={label} className={cx("h-0.5 overflow-hidden bg-champ/20", className)}>
    {/* The track positions the moving part, so the bar itself can be fixed or absolute. */}
    <div className="relative size-full">
      <span className="absolute inset-y-0 -left-2/5 w-2/5 animate-load bg-champ shadow-[0_0_12px_var(--champ)] motion-reduce:left-0 motion-reduce:w-full motion-reduce:opacity-60" />
    </div>
  </div>
);

interface SkeletonLineProps {
  /** Any CSS length, or px. */
  width?: number | string;
  /** In px. */
  height?: number;
  className?: string;
}

/** One line of text. */
export const SkeletonLine = ({ width = "100%", height = 12, className }: SkeletonLineProps) => (
  <Block className={className} style={{ width, height }} />
);

interface SkeletonCardProps {
  /** How many lines. */
  lines?: number;
  /** A large portrait first, like the rank card. */
  media?: boolean;
  /** List rows with a small square, like the champion list. */
  rows?: boolean;
  className?: string;
}

/** A card of lines, optionally with a portrait or list rows. */
export const SkeletonCard = ({ lines = 3, media = false, rows = false, className }: SkeletonCardProps) => (
  <GlassCard aria-hidden className={cx("gap-3.5", className)}>
    <Block style={{ width: 90, height: 10 }} />
    {media ? (
      <div className="flex items-center gap-4">
        <Block className="chamfer cut-lg size-22" />
        <div className="flex flex-1 flex-col gap-2.5">
          <Block style={{ width: "70%", height: 26 }} />
          <Block style={{ width: "40%", height: 10 }} />
        </div>
      </div>
    ) : null}
    {Array.from({ length: lines }, (_, n) => (
      <div key={n} className="flex items-center gap-3">
        {rows ? <Block style={{ width: 36, height: 36 }} /> : null}
        <Block style={{ width: `${Math.max(88 - n * 13, 30)}%`, height: rows ? 14 : 10 }} />
      </div>
    ))}
  </GlassCard>
);
