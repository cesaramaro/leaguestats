import Image from "next/image";
import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { tintStyle } from "@/lib/tint";

const SCRIM_CLASSES = {
  vignette: "shadow-[inset_0_0_16rem_var(--vignette)]",
  fade: "bg-[linear-gradient(180deg,transparent_0%,transparent_26%,var(--ground)_88%)] shadow-[inset_0_14rem_12rem_-12rem_var(--vignette)]",
  launcher:
    "shadow-[inset_0_0_16rem_var(--vignette)] bg-[linear-gradient(0deg,var(--ground)_8%,color-mix(in_srgb,var(--ground)_70%,transparent)_55%,transparent_80%)] lg:bg-[linear-gradient(90deg,var(--ground)_0%,color-mix(in_srgb,var(--ground)_82%,transparent)_30%,transparent_62%),linear-gradient(0deg,var(--ground)_0%,transparent_26%)]",
} as const;

interface BackdropProps {
  children: ReactNode;
  /** The splash art. Without one, the page sits on plain `ground`. */
  src?: string;
  /** Where the art is anchored (`object-position`). */
  position?: string;
  /** The page's tint (a hex color), for everything inside. */
  tint?: string;
  /**
   * What lies over the art. `vignette`: darkened edges. `fade`, for profiles: the art fades to solid
   * `ground` by 88% of the viewport, so the cards below sit on calm. `launcher`, for Home: `ground`
   * runs left to right on desktop (solid at the edge, gone by about 60%) and bottom up on phones.
   */
  scrim?: keyof typeof SCRIM_CLASSES;
  /** Not-found and error pages: the art goes grey, blurred and dim, since no champion is known. */
  muted?: boolean;
  /** Names the featured art, bottom-right ("Ahri · Spirit Blossom"). */
  credit?: string;
  className?: string;
}

/**
 * Every page starts here: the champion's splash, fixed and full-bleed, fading in over 500ms (at once
 * with reduced motion), under a veil and a vignette. The splash is the page's Largest Contentful
 * Paint, so it's preloaded. The ground under it takes the champion's wash (`champ-ground`).
 */
const Backdrop = ({
  children,
  src,
  position = "center 20%",
  tint,
  scrim = "vignette",
  muted = false,
  credit,
  className,
}: BackdropProps) => (
  <div
    className={cx("champ-ground relative isolate min-h-screen bg-ground font-sans text-ink", className)}
    style={tintStyle(tint)}
  >
    {src ? (
      <div
        aria-hidden
        data-testid="backdrop-art"
        className={cx(
          "fixed inset-0 -z-20 overflow-hidden",
          muted && "scale-[1.06] blur-md brightness-[.72] grayscale",
        )}
      >
        <Image
          // A new splash is a new image, so it fades in instead of replacing the old one in place.
          key={src}
          src={src}
          alt=""
          fill
          preload
          sizes="100vw"
          className="animate-fade object-cover"
          style={{ objectPosition: position }}
        />
      </div>
    ) : null}
    <div aria-hidden className={cx("fixed inset-0 -z-10 bg-veil", SCRIM_CLASSES[scrim])} />
    {credit ? (
      // From xl only: narrower, the centered footer's legal text runs under the corner.
      <p className="absolute right-5 bottom-5 z-10 m-0 hidden font-mono text-data-sm text-ink-faint xl:block">
        {credit}
      </p>
    ) : null}
    <div className="relative">{children}</div>
  </div>
);

export default Backdrop;
