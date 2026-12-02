import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { BackgroundSummoner } from "@/components/ui/background-layer";
import { REGIONS } from "@/lib/riot/regions";

/** No player with that Riot ID on that server. */
const SummonerNotFound = () => {
  return (
    <BackgroundSummoner imageSrc={"/images/vex.jpg"}>
      <div className="flex flex-col w-full max-w-1072 min-h-screen m-auto px-4 xl:px-0">
        <NavBarWSearch />

        <div className="flex flex-col h-full place-content-center px-6 font-bold text-2xl sm:text-4xl text-gray-300 sm:text-justify">
          <p>We couldn&apos;t find that summoner... :&#40;</p>
          <p>Check the Riot ID, including the #tag, or try another region.</p>
          <p className="mt-8 font-bold text-2xl sm:text-3xl text-black">Regions</p>
          <ul className="text-xl sm:text-2xl">
            {Object.entries(REGIONS).map(([code, r]) => (
              <li key={code}>
                {code.toUpperCase()} ({r.name})
              </li>
            ))}
          </ul>
        </div>
      </div>
    </BackgroundSummoner>
  );
};

export default SummonerNotFound;
