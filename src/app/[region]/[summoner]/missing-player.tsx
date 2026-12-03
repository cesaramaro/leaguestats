"use client";

import { usePathname } from "next/navigation";
import Button from "@/components/ui/button";
import Chip from "@/components/ui/chip";
import EmptyState from "@/components/ui/empty-state";
import { REGIONS, type Region } from "@/lib/riot/regions";
import { formatRiotId, profilePath, riotIdFromPath } from "@/lib/riot/riot-id";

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
          ? `We couldn't find ${formatRiotId(found.riotId)} in ${REGIONS[found.region].name}`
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
          <span className="mr-1 eyebrow">Try in</span>
          {others.map((r) => (
            <Chip key={r} href={profilePath(r, found.riotId)} title={REGIONS[r].name}>
              {r}
            </Chip>
          ))}
        </nav>
      ) : null}
    </EmptyState>
  );
};

export default MissingPlayer;
