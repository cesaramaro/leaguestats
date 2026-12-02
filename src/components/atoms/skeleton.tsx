import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import GlassCard from "./glass-card";

const BLOCK =
  "block shrink-0 rounded-sm bg-[linear-gradient(90deg,var(--fill)_0%,var(--fill-hover)_40%,var(--fill)_80%)] bg-size-[300%_100%] animate-shimmer";

interface BlockProps {
  className?: string;
  style?: CSSProperties;
}

const Block = ({ className, style }: BlockProps) => <span className={cx(BLOCK, className)} style={style} />;

/** The match row's grid, so the skeleton holds the same layout as the real card. */
const MATCH_GRID =
  "grid grid-cols-[48px_88px_minmax(0,1fr)_36px] items-center gap-x-3 gap-y-2 @2xl:min-h-[96px] @2xl:grid-cols-[60px_128px_minmax(150px,1fr)_105px_212px_44px] @2xl:gap-x-5";

const MatchSkeleton = () => (
  <GlassCard flush className="@container w-full flex-col overflow-hidden">
    <div className={MATCH_GRID}>
      <div className="row-span-3 flex flex-col items-center justify-center gap-1.5 self-stretch bg-fill @2xl:row-span-1">
        <Block style={{ width: 22, height: 24 }} />
        <Block style={{ width: 30, height: 9 }} />
      </div>
      <div className="relative -ml-3 h-[76px] self-start bg-fill @2xl:-ml-5 @2xl:h-auto @2xl:self-stretch" />
      <div className="flex min-w-0 flex-col gap-2 py-3">
        <Block style={{ width: "70%", height: 10 }} />
        <Block style={{ width: "55%", height: 20 }} />
      </div>
      <div className="col-span-3 col-start-2 row-start-2 grid grid-cols-[repeat(7,24px)] gap-[3px] @2xl:col-span-1 @2xl:col-start-auto @2xl:row-start-auto @2xl:grid-cols-[repeat(4,24px)]">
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

const HeroSkeleton = () => (
  <div className="@container">
    <div className="flex flex-col gap-4 @2xl:gap-5">
      <div className="flex items-end gap-4 @2xl:gap-6 @2xl:pt-8">
        <Block className="chamfer cut-lg size-[72px] @2xl:size-[104px]" />
        <div className="flex flex-1 flex-col gap-3">
          <Block className="h-8 w-3/4 max-w-[320px] @2xl:h-11" />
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

interface SkeletonProps {
  /**
   * `line`: one text line. `bar`: the 2px loading bar pinned to the top of a page. `hero`, `card`,
   * `chart` and `match`: the shapes of those parts, so the page keeps its layout while it loads.
   */
  variant?: "line" | "bar" | "hero" | "card" | "chart" | "match";
  /** `line`: width (px or any CSS length). */
  width?: number | string;
  /** `line`: height in px; `card`: minimum height; `chart`: plot height. */
  height?: number;
  /** `card`: how many lines. */
  lines?: number;
  /** `card`: a large portrait first, like the rank card. */
  media?: boolean;
  /** `card`: list rows with a small square, like the champion list. */
  rows?: boolean;
  /** `bar`: what's loading, for screen readers. */
  label?: string;
  className?: string;
}

/**
 * A shimmering placeholder in the shape of what's loading. Loading UI is always this (and
 * `loading.tsx`), never a component drawing a blank because a prop is missing. The shapes are hidden
 * from screen readers; the `bar` says what's loading.
 */
const Skeleton = ({
  variant = "line",
  width = "100%",
  height,
  lines = 3,
  media = false,
  rows = false,
  label = "Loading",
  className,
}: SkeletonProps) => {
  if (variant === "bar") {
    return (
      <div role="progressbar" aria-label={label} className={cx("h-0.5 overflow-hidden bg-champ/20", className)}>
        {/* The track positions the moving part, so the bar itself can be fixed or absolute. */}
        <div className="relative size-full">
          <span className="absolute inset-y-0 -left-[40%] w-[40%] animate-load bg-champ shadow-[0_0_12px_var(--champ)] motion-reduce:left-0 motion-reduce:w-full motion-reduce:opacity-60" />
        </div>
      </div>
    );
  }
  if (variant === "line") {
    return <Block className={className} style={{ width, height: height ?? 12 }} />;
  }
  return (
    <div aria-hidden className={className}>
      {variant === "match" ? <MatchSkeleton /> : null}
      {variant === "hero" ? <HeroSkeleton /> : null}
      {variant === "card" ? (
        <GlassCard className="flex-col gap-3.5" style={height ? { minHeight: height } : undefined}>
          <Block style={{ width: 90, height: 10 }} />
          {media ? (
            <div className="flex items-center gap-4">
              <Block className="chamfer cut-lg size-[88px]" />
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
      ) : null}
      {variant === "chart" ? (
        <GlassCard className="flex-col gap-3.5">
          <Block style={{ width: 120, height: 10 }} />
          <Block style={{ width: 160, height: 24 }} />
          <Block
            className="rounded-md mask-[linear-gradient(0deg,#000,rgba(0,0,0,.25))]"
            style={{ height: height ?? 150 }}
          />
        </GlassCard>
      ) : null}
    </div>
  );
};

export default Skeleton;
