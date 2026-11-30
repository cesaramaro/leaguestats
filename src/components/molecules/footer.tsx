import Link from "next/link";
import { cx } from "@/lib/cx";

const LINK =
  "text-ink-muted no-underline hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-champ";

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
        "max-w-[720px] font-sans text-[11px] leading-4 font-[450] text-ink-faint",
        left ? "text-left" : "mx-auto text-center",
        className,
      )}
    >
      <div
        className={cx(
          "mb-3 flex flex-wrap items-baseline gap-x-5 gap-y-2 text-[13px] font-semibold",
          left ? "justify-start" : "justify-center",
        )}
      >
        <span className="font-display text-[15px] leading-none font-black tracking-[-.04em] text-ink font-expanded">
          nerf this.
        </span>
        <Link href="/about" className={LINK}>
          About
        </Link>
        <a href={github} className={LINK}>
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
