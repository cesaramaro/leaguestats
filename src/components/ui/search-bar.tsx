"use client";

import { useActionState } from "react";
import { REGIONS } from "@/lib/riot/regions";
import { searchSummoner } from "@/lib/search-action";
import type { SearchState } from "@/lib/search";
import Card from "./card";
import SearchButton from "./search-button";

const INITIAL: SearchState = { summoner: "", region: "na" };

/**
 * The Riot ID search. The form posts to a server action, so it works before JavaScript loads, or
 * without it. A search that can't go anywhere comes back with the input kept and a hint below.
 */
const SearchBar = () => {
  const [state, action] = useActionState(searchSummoner, INITIAL);

  return (
    <form action={action} className="relative flex text-2xl justify-center">
      <Card className="flex flex-row place-items-center w-full h-[5rem] gap-6 focus-within:ring-2 focus-within:ring-white/80">
        {/* Each search that comes back remounts the field (it's keyed by the attempt), and after one
            that can't go anywhere it takes focus so the input can be fixed. Without JavaScript the
            server-rendered autofocus does the same. */}
        <input
          key={state.attempt}
          autoFocus={Boolean(state.error)}
          className="focus-visible:outline-hidden w-5/6 bg-transparent font-semibold placeholder:font-normal placeholder:text-white placeholder:opacity-50"
          id="summoner"
          name="summoner"
          type="text"
          aria-label="Riot ID"
          placeholder="Riot ID, e.g. Name#NA1…"
          autoComplete="off"
          spellCheck={false}
          required
          defaultValue={state.summoner}
          aria-invalid={state.error ? true : undefined}
          aria-describedby={state.error ? "search-error" : undefined}
        />
        {/* Keyed so a returned region becomes the default the form resets to (a select's default
            doesn't update in place). */}
        <select
          key={state.region}
          name="region"
          aria-label="Region"
          defaultValue={state.region}
          className="focus-visible:outline-hidden bg-transparent font-semibold"
        >
          {Object.entries(REGIONS).map(([code, r]) => (
            <option key={code} value={code} title={r.name} className="bg-surface text-ink">
              {code.toUpperCase()}
            </option>
          ))}
        </select>
        <SearchButton />
      </Card>
      <p id="search-error" role="alert" className="absolute top-full mt-2 text-base font-semibold text-white">
        {state.error}
      </p>
    </form>
  );
};

export default SearchBar;
