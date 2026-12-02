import Skeleton from "@/components/atoms/skeleton";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";
import { BackgroundSummoner } from "@/components/ui/background-layer";

/** The profile in skeletons while it loads. The not-found screen is its own page (not-found.tsx). */
const Loading = () => {
  return (
    <BackgroundSummoner>
      <Skeleton variant="bar" label="Loading the profile" className="fixed inset-x-0 top-0 z-50" />
      <div className="w-full max-w-268 m-auto px-4 xl:px-0">
        <NavBarWSearch />
        <div className="flex flex-col items-center xl:flex-row xl:items-start justify-center gap-6">
          <Skeleton variant="card" media lines={2} className="w-75" />
          <div className="flex w-175 flex-col gap-6">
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
