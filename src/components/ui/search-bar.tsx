"use client";

import type { SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import SearchIcon from "@/assets/icons/search-icon.svg";
import { REGIONS, isRegion } from "@/lib/riot/regions";
import { parseRiotId, riotIdSlug } from "@/lib/riot/riot-id";
import Card from "./card";

/**==============================================
 * *                   INFO
 * Reusable component for searchbar form.
 * Contained within a form and of fixed w-640 width
 * Should Follow .card color can change
 *=============================================**/
const SearchBar = (props: { color?: string }) => {
  const router = useRouter();

  const redirectToSummoner = (event: SyntheticEvent<HTMLFormElement, SubmitEvent>) => {
    event.preventDefault();
    const form = event.currentTarget.elements;
    const typed = (form.namedItem("summoner") as HTMLInputElement).value;
    const region = (form.namedItem("region") as HTMLSelectElement).value;
    const riotId = isRegion(region) ? parseRiotId(typed, region) : null;
    if (riotId) {
      router.push(`/${region}/${riotIdSlug(riotId)}`);
    }
  };

  return (
    <form onSubmit={redirectToSummoner} className="flex font-Inter text-2xl justify-center">
      <Card
        className="flex flex-row place-items-center w-full h-80 gap-6 focus-within:ring-2 focus-within:ring-white/80"
        color={props.color}
      >
        <input
          className="focus-visible:outline-hidden w-5/6 bg-transparent font-semibold placeholder:font-normal placeholder:text-white placeholder:opacity-50"
          id="summoner"
          name="summoner"
          type="text"
          aria-label="Riot ID"
          placeholder="Riot ID, e.g. Name#NA1"
          required
        />
        <select
          name="region"
          aria-label="Region"
          defaultValue="na"
          className="focus-visible:outline-hidden bg-transparent font-semibold"
        >
          {Object.entries(REGIONS).map(([code, r]) => (
            <option key={code} value={code} title={r.name} className="text-black">
              {code.toUpperCase()}
            </option>
          ))}
        </select>
        <button className="h-6" type="submit" name="search" aria-label="Search">
          <SearchIcon height="100%" />
        </button>
      </Card>
    </form>
  );
};

export default SearchBar;
