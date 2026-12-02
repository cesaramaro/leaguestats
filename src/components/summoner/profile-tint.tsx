"use client";

import type { CSSProperties, ReactNode } from "react";
import { useDominantColor } from "@/components/ui/dominant-color";
import { brighten, darken, shiftColor } from "@/lib/color";

interface ProfileTintProps {
  splash: string;
  children: ReactNode;
}

/**
 * Tints the profile with the splash art's dominant color. Reading the image's pixels needs a canvas,
 * so this is the only client part of the profile: it sets the colors as CSS variables on a
 * `display: contents` wrapper, and the server-rendered cards and backgrounds below read them.
 *
 * - `--champ`: the tint; cards are this at 80%.
 * - `--champ-dark`: backgrounds behind items and the page gradient.
 * - `--champ-accent`, `--champ-accent-bg`, `--champ-text`: accent borders (icons, levels).
 */
const ProfileTint = ({ splash, children }: ProfileTintProps) => {
  const { data } = useDominantColor(splash);
  const color = shiftColor(data);
  const accent = brighten(color, 10);
  const style = {
    "--champ": color,
    "--champ-dark": darken(color, 10),
    "--champ-accent": accent,
    "--champ-accent-bg": brighten(accent, 10),
    "--champ-text": darken(color, 20),
  } as CSSProperties;

  return (
    <div className="contents" style={style}>
      {children}
    </div>
  );
};

export default ProfileTint;
