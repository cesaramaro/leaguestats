import LoadingCard from "@/components/summoner/LoadingCard";
import LoadingMatch from "@/components/match/LoadingMatch";
import NavBarWSearch from "@/components/ui/NavBarWSearch";
import { REGIONS } from "@/lib/riot/regions";
import { BackgroundSummoner } from "@/components/ui/BackgroundLayer";

export default function Loading({ error }: { error?: boolean }) {
  if (error) {
    return (
      <BackgroundSummoner imageSrc={"/images/vex.jpg"}>
        <div className="flex flex-col w-1072 h-screen m-auto">
          <NavBarWSearch />

          <div className="flex flex-col h-full place-content-center px-6 font-bold text-4xl text-gray-300 text-justify">
            <p>We couldn&apos;t find that summoner... :&#40;</p>
            <p>Try another region or verify the username is spelled correctly</p>
            <p className="mt-8 font-bold text-3xl text-black">Regions</p>
            <ul className="text-2xl">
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
  }

  return (
    <BackgroundSummoner>
      <div className="w-1072 m-auto">
        <NavBarWSearch />
        <div className="flex flex-row justify-center gap-6">
          <LoadingCard />
          <div className="flex flex-col gap-6">
            <LoadingMatch />
            <LoadingMatch />
          </div>
        </div>
      </div>
    </BackgroundSummoner>
  );
}
