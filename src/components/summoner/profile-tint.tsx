import type { CSSProperties, ReactNode } from "react";
import type { ChampionTint } from "@/lib/ddragon/tint";
import { brighten, darken, shiftColor } from "@/lib/color";

interface Props {
  /** The main champion's tint, computed on the server; null when no champion is known. */
  tint: ChampionTint | null;
  children: ReactNode;
}

/**
 * Tints the profile with the player's main champion. The colors arrive with the page as CSS
 * variables on a `display: contents` wrapper, so there's no flash and no leftover tint from the
 * previous profile.
 *
 * - `--champ` and `--champ-accent`: the design tokens. Without a champion they're left alone, so the
 *   default violet shows.
 * - `--tint`, `--tint-dark`, `--tint-accent`, `--tint-accent-bg`, `--tint-text`: the current cards,
 *   backgrounds and accent borders, derived from the splash color as before.
 */
const ProfileTint = ({ tint, children }: Props) => {
  const color = shiftColor(tint?.sampled);
  const accent = brighten(color, 10);
  const style = {
    ...(tint ? { "--champ": tint.champ, "--champ-accent": tint.accent } : {}),
    "--tint": color,
    "--tint-dark": darken(color, 10),
    "--tint-accent": accent,
    "--tint-accent-bg": brighten(accent, 10),
    "--tint-text": darken(color, 20),
  } as CSSProperties;

  return (
    <div className="contents" style={style}>
      {children}
    </div>
  );
};

export default ProfileTint;
