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
 * - `--champ` and `--champ-accent`: the design tokens.
 * - `--tint`, `--tint-dark`, `--tint-accent`, `--tint-accent-bg`, `--tint-text`: the current cards,
 *   backgrounds and accent borders, derived from the sampled splash color.
 *
 * Without a champion nothing is set inline: the `profile-tint` utility derives the `--tint*` colors
 * from the default `--champ`, so the default palette lives only in the design tokens.
 */
const ProfileTint = ({ tint, children }: Props) => {
  let style: CSSProperties | undefined;
  if (tint) {
    const color = shiftColor(tint.sampled);
    const accent = brighten(color, 10);
    style = {
      "--champ": tint.champ,
      "--champ-accent": tint.accent,
      "--tint": color,
      "--tint-dark": darken(color, 10),
      "--tint-accent": accent,
      "--tint-accent-bg": brighten(accent, 10),
      "--tint-text": darken(color, 20),
    } as CSSProperties;
  }

  return (
    <div className="profile-tint contents" style={style}>
      {children}
    </div>
  );
};

export default ProfileTint;
