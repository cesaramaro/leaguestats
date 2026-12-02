import LoadingCard from "@/components/summoner/loading-card";
import LoadingMatch from "@/components/match/loading-match";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { BackgroundSummoner } from "@/components/ui/background-layer";

/** Placeholder profile while it loads. The not-found screen is its own page (not-found.tsx). */
const Loading = () => {
  return (
    <BackgroundSummoner>
      <div className="w-full max-w-1072 m-auto px-4 xl:px-0">
        <NavBarWSearch />
        <div className="flex flex-col items-center xl:flex-row xl:items-start justify-center gap-6">
          <LoadingCard />
          <div className="flex w-full flex-col gap-6 xl:w-auto">
            <LoadingMatch />
            <LoadingMatch />
          </div>
        </div>
      </div>
    </BackgroundSummoner>
  );
};

export default Loading;
