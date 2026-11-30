import LoadingCard from "@/components/summoner/loading-card";
import LoadingMatch from "@/components/match/loading-match";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { BackgroundSummoner } from "@/components/ui/background-layer";

/** Placeholder profile while it loads. The not-found screen is its own page (not-found.tsx). */
const Loading = () => {
  return (
    <BackgroundSummoner>
      <div className="w-[67rem] m-auto">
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
};

export default Loading;
