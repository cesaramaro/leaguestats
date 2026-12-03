import type { CSSProperties, SVGProps } from "react";
import CheckIcon from "@/assets/icons/check-icon.svg";
import ClockIcon from "@/assets/icons/clock-icon.svg";
import CloseIcon from "@/assets/icons/close-icon.svg";
import DamageIcon from "@/assets/icons/damage-icon.svg";
import GithubIcon from "@/assets/icons/github-icon.svg";
import GoldIcon from "@/assets/icons/gold-icon.svg";
import HomeIcon from "@/assets/icons/home-icon.svg";
import InfoIcon from "@/assets/icons/info-icon.svg";
import KpIcon from "@/assets/icons/kp-icon.svg";
import LogoIcon from "@/assets/icons/logo-icon.svg";
import MinionIcon from "@/assets/icons/minion-icon.svg";
import SearchIcon from "@/assets/icons/search-icon.svg";
import ShareIcon from "@/assets/icons/share-icon.svg";
import { cx } from "@/lib/cx";

/** The single-ink icons in `src/assets/icons`: the app's ten, plus check, close and share from Font Awesome 6 Solid. */
export type IconName =
  | "check"
  | "clock"
  | "close"
  | "damage"
  | "github"
  | "gold"
  | "home"
  | "info"
  | "kp"
  | "logo"
  | "minion"
  | "search"
  | "share";

/** Width over height, for the icons that aren't square. */
const ASPECT: Partial<Record<IconName, number>> = {
  logo: 354 / 167,
  github: 197 / 167,
  check: 448 / 512,
  close: 384 / 512,
  share: 448 / 512,
};

const Svg = ({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) => {
  switch (name) {
    case "check":
      return <CheckIcon {...props} />;
    case "clock":
      return <ClockIcon {...props} />;
    case "close":
      return <CloseIcon {...props} />;
    case "damage":
      return <DamageIcon {...props} />;
    case "github":
      return <GithubIcon {...props} />;
    case "gold":
      return <GoldIcon {...props} />;
    case "home":
      return <HomeIcon {...props} />;
    case "info":
      return <InfoIcon {...props} />;
    case "kp":
      return <KpIcon {...props} />;
    case "logo":
      return <LogoIcon {...props} />;
    case "minion":
      return <MinionIcon {...props} />;
    case "search":
      return <SearchIcon {...props} />;
    case "share":
      return <ShareIcon {...props} />;
  }
};

interface IconProps {
  name: IconName;
  /** Height in px; the width follows the icon's shape. */
  size?: number;
  /** Names the icon for screen readers. Without one it's decoration and hidden from them. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

/** A single-ink icon in `currentColor`. */
const Icon = ({ name, size = 16, label, className, style }: IconProps) => (
  <Svg
    name={name}
    width={Math.round(size * (ASPECT[name] ?? 1))}
    height={size}
    className={cx("inline-block shrink-0 align-[-0.125em]", className)}
    style={style}
    focusable="false"
    role={label ? "img" : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
  />
);

export default Icon;
