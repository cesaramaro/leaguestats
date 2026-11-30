import LoadingCard from "@/components/summoner/LoadingCard";
import LoadingMatch from "@/components/match/LoadingMatch";
import NavBarWSearch from "@/components/ui/NavBarWSearch";
import { BackgroundSummoner } from "@/components/ui/BackgroundLayer";

/** Placeholder profile while it loads. The not-found screen is its own page (not-found.tsx). */
export default function Loading() {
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
