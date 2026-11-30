"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { cx } from "@/lib/cx";
import { tintStyle } from "@/lib/tint";

interface Splash {
  name: string;
  skin?: string;
  src: string;
  /** Where the thumbnail centers the art. */
  position?: string;
  /** The splash's tint (a hex color), for its thumbnail's frame. */
  tint?: string;
}

interface SplashPickerProps {
  items: Splash[];
  /** The selected index (controlled); otherwise it starts at the first. */
  value?: number;
  onChange?: (index: number) => void;
  label?: string;
  align?: "start" | "end";
  className?: string;
}

/**
 * Chooses the home page's featured splash: a radio group of chamfered thumbnails. Arrow keys move
 * the choice, as in any radio group, and only the chosen one is in the tab order.
 */
const SplashPicker = ({
  items,
  value,
  onChange,
  label = "Featured",
  align = "start",
  className,
}: SplashPickerProps) => {
  const [own, setOwn] = useState(0);
  // An index outside the list would leave no thumbnail in the tab order, so it's clamped.
  const current = Math.min(Math.max(value ?? own, 0), Math.max(items.length - 1, 0));
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const chosen = items[current];

  const pick = (index: number) => {
    setOwn(index);
    onChange?.(index);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    if (step === undefined || items.length === 0) {
      return;
    }
    event.preventDefault();
    const next = (current + step + items.length) % items.length;
    pick(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className={cx("flex flex-col gap-2 font-sans", align === "end" ? "items-end" : "items-start", className)}>
      <div className="flex items-baseline gap-2 text-shadow-art">
        <span className="font-sans text-overline text-ink-faint uppercase">{label}</span>
        {chosen ? (
          <b className="font-display text-sm leading-none font-black text-ink font-expanded">{chosen.name}</b>
        ) : null}
        {chosen?.skin ? <span className="font-mono text-data-sm text-ink-muted">{chosen.skin}</span> : null}
      </div>
      <div role="radiogroup" aria-label={`${label} splash`} className="flex gap-2" onKeyDown={onKeyDown}>
        {items.map((item, i) => {
          const on = i === current;
          return (
            <button
              key={item.src}
              ref={(el) => {
                buttons.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={on}
              aria-label={item.skin ? `${item.name}, ${item.skin}` : item.name}
              tabIndex={on ? 0 : -1}
              style={tintStyle(item.tint)}
              onClick={() => {
                pick(i);
              }}
              className={cx(
                "chamfer cut-sm h-[38px] w-[60px] border-0 p-0.5 transition sm:h-11 sm:w-[72px]",
                on ? "-translate-y-[3px] bg-champ opacity-100" : "bg-glass-edge-strong opacity-60 hover:opacity-100",
                "focus-visible:bg-ink focus-visible:opacity-100",
              )}
            >
              {/* Through next/image, so a thumbnail downloads a thumbnail, not the full splash. */}
              <span className="chamfer relative block size-full overflow-hidden [--cut:5px]">
                <Image
                  src={item.src}
                  alt=""
                  fill
                  sizes="72px"
                  className="object-cover"
                  style={{ objectPosition: item.position ?? "center" }}
                />
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SplashPicker;
