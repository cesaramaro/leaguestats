import { REGIONS } from "@/lib/riot/regions";
import { searchSummoner } from "@/lib/search-action";
import Card from "./card";
import SearchButton from "./search-button";

/**
 * The Riot ID search. The form posts to a server action, so it works before JavaScript loads, or
 * without it; only the button (pending state) runs in the browser.
 */
const SearchBar = () => {
  return (
    <form action={searchSummoner} className="flex font-Inter text-2xl justify-center">
      <Card className="flex flex-row place-items-center w-full h-80 gap-6 focus-within:ring-2 focus-within:ring-white/80">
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
        <SearchButton />
      </Card>
    </form>
  );
};

export default SearchBar;
