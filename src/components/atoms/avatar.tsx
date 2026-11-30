import Image from "next/image";
import type { CSSProperties } from "react";
import { cx } from "@/lib/cx";
import { tintStyle } from "@/lib/tint";

interface AvatarProps {
  /** Who or what it shows; also the image's alt text and the initials when there's no image. */
  name: string;
  /** A champion square or profile icon from Data Dragon. Without one, the initials show. */
  src?: string;
  /** Level badge in the corner. */
  level?: number;
  /** Size in px, or `fluid` to fill the parent (which then sets `--acut` for the cut). */
  size?: number | "fluid";
  /** False drops the champ frame for a faint hairline (lists, other players). */
  frame?: boolean;
  /** Crop: where the art sits and how far it's zoomed. */
  position?: string;
  zoom?: number;
  /** Re-tints this avatar's frame (a hex color). */
  tint?: string;
  className?: string;
}

/** The chamfer grows with the portrait: 16px from 88px, 10px from 48px, 6px below. */
const cutFor = (size: number) => (size >= 88 ? 16 : size >= 48 ? 10 : 6);

/** A chamfered portrait in a champ frame, with an optional level badge. */
const Avatar = ({ name, src, level, size = 56, frame = true, position, zoom, tint, className }: AvatarProps) => {
  const fluid = size === "fluid";
  const style = {
    ...tintStyle(tint),
    ...(fluid ? {} : { width: size, height: size, "--acut": `${cutFor(size)}px` }),
  } as CSSProperties;
  const crop: CSSProperties | undefined =
    position || zoom
      ? { objectPosition: position, transform: zoom ? `scale(${zoom})` : undefined, transformOrigin: position }
      : undefined;
  const badge = fluid ? 12 : size >= 88 ? 12 : size >= 48 ? 10 : 9;

  return (
    <div className={cx("relative shrink-0", fluid && "size-full", className)} style={style}>
      <span
        className={cx(
          "chamfer box-border block size-full [--cut:var(--acut,10px)]",
          frame ? "bg-champ p-[2px]" : "bg-glass-edge-strong p-px",
        )}
      >
        <span className="chamfer relative grid size-full place-items-center overflow-hidden bg-surface [--cut:calc(var(--acut,10px)-1px)]">
          {src ? (
            <Image
              src={src}
              alt={name}
              fill
              sizes={fluid ? "160px" : `${size}px`}
              className="max-w-none object-cover"
              style={crop}
            />
          ) : (
            <span
              aria-label={name}
              role="img"
              className="font-display leading-none font-extrabold text-ink-muted uppercase font-wide"
              style={{ fontSize: fluid ? "1.4em" : Math.round(size * 0.36) }}
            >
              {name.trim().slice(0, 2)}
            </span>
          )}
        </span>
      </span>
      {level === undefined ? null : (
        <span
          className={cx(
            "chamfer cut-xs absolute -right-1.5 -bottom-1.5 box-border grid h-[1.8em] min-w-[2.2em] place-items-center px-[.45em] font-mono leading-none font-semibold",
            frame ? "bg-champ text-champ-ink" : "bg-surface-raised text-ink",
          )}
          style={{ fontSize: badge }}
        >
          <span className="sr-only">Level </span>
          {level}
        </span>
      )}
    </div>
  );
};

export default Avatar;
