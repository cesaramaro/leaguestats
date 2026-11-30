import Skeleton from "@/components/atoms/skeleton";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { BackgroundSummoner } from "@/components/ui/background-layer";

/** The profile in skeletons while it loads. The not-found screen is its own page (not-found.tsx). */
const Loading = () => {
  return (
    <BackgroundSummoner>
      <Skeleton variant="bar" label="Loading the profile" className="fixed inset-x-0 top-0 z-50" />
      <div className="w-[67rem] m-auto">
        <NavBarWSearch />
        <div className="flex flex-row justify-center gap-6">
          <Skeleton variant="card" media lines={2} className="w-[18.75rem]" />
          <div className="flex w-[43.75rem] flex-col gap-6">
            <Skeleton variant="match" />
            <Skeleton variant="match" />
            <Skeleton variant="match" />
          </div>
        </div>
      </div>
    </BackgroundSummoner>
  );
};

export default Loading;
