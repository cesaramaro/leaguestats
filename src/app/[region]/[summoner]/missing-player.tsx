"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Button from "@/components/atoms/button";
import EmptyState from "@/components/organisms/empty-state";
import { REGIONS, type Region } from "@/lib/riot/regions";
import { riotIdFromPath, riotIdSlug } from "@/lib/riot/riot-id";

const CHIP =
  "chamfer cut-sm inline-flex h-[22px] items-center bg-fill px-2 font-sans text-[11px] leading-none font-semibold tracking-[.1em] text-ink-muted uppercase no-underline hover:bg-fill-hover hover:text-ink focus-visible:shadow-[inset_0_0_0_2px_var(--champ)] focus-visible:outline-none pointer-coarse:h-8";

/** Puts the cursor in the TopBar's search, with what was searched selected, to fix it. */
const searchAgain = () => {
  const input = document.querySelector<HTMLInputElement>('input[name="summoner"]');
  input?.focus();
  input?.select();
};

/**
 * The not-found page's card: names the exact Riot ID and region that weren't found, offers the same
 * Riot ID in every other region, and puts the cursor back in the search. The page has no params, so
 * the Riot ID comes from the URL.
 */
const MissingPlayer = () => {
  const found = riotIdFromPath(usePathname());
  const others = found ? (Object.keys(REGIONS) as Region[]).filter((r) => r !== found.region) : [];
  return (
    <EmptyState
      code="who?"
      title={
        found
          ? `We couldn't find ${found.riotId.gameName}#${found.riotId.tagLine} in ${REGIONS[found.region].name}`
          : "We couldn't find that summoner"
      }
      actions={
        <>
          <Button variant="champ" icon="search" onClick={searchAgain}>
            Search again
          </Button>
          <Button variant="ghost" href="/">
            Back home
          </Button>
        </>
      }
    >
      <p className="m-0">Check the spelling and the tag after the #, or try another region.</p>
      {found ? (
        <nav aria-label="Try in another region" className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-sans text-overline text-ink-faint uppercase">Try in</span>
          {others.map((r) => (
            <Link key={r} href={`/${r}/${riotIdSlug(found.riotId)}`} title={REGIONS[r].name} className={CHIP}>
              {r}
            </Link>
          ))}
        </nav>
      ) : null}
    </EmptyState>
  );
};

export default MissingPlayer;
