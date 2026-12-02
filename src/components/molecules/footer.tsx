import Link from "next/link";
import { cx } from "@/lib/cx";

const LINK_CLASSES =
  "text-ink-muted no-underline hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-champ";

interface FooterProps {
  /** The Data Dragon patch the page's art and data come from. */
  patch?: string;
  github?: string;
  align?: "center" | "left";
  className?: string;
}

/** The brand, About, GitHub and the patch, over Riot's legal line (verbatim, as Riot requires). */
const Footer = ({
  patch,
  github = "https://github.com/cesaramaro/leaguestats",
  align = "center",
  className,
}: FooterProps) => {
  const left = align === "left";
  return (
    <footer
      className={cx(
        "max-w-180 font-sans text-overline/4 font-book text-ink-faint",
        left ? "text-left" : "mx-auto text-center",
        className,
      )}
    >
      <div
        className={cx(
          "mb-3 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-label",
          left ? "justify-start" : "justify-center",
        )}
      >
        <span className="font-display text-body leading-none font-black tracking-tighter text-ink font-expanded">
          nerf this.
        </span>
        <Link href="/about" className={LINK_CLASSES}>
          About
        </Link>
        <a href={github} className={LINK_CLASSES}>
          GitHub
        </a>
        {patch ? <span className="font-mono text-xs leading-none">Patch {patch}</span> : null}
      </div>
      <p className="m-0">
        nerf this. isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or opinions of Riot Games or
        anyone officially involved in producing or managing Riot Games properties. Riot Games, and all associated
        properties are trademarks or registered trademarks of Riot Games, Inc.
      </p>
    </footer>
  );
};

export default Footer;
