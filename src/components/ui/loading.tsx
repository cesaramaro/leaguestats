import { SkeletonBar, SkeletonCard, SkeletonMatch } from "./skeleton";
import Footer from "@/components/layout/footer";
import Backdrop from "@/components/layout/backdrop";
import ProfileLayout from "@/components/layout/profile-layout";
import TopBar from "@/components/layout/top-bar";

/** The profile in skeletons while it loads. The not-found screen is its own page (not-found.tsx). */
const Loading = () => {
  return (
    <Backdrop fade>
      <SkeletonBar label="Loading the profile" className="fixed inset-x-0 top-0 z-50" />
      <TopBar search={{ keepFromPath: true }} className="mx-auto max-w-page px-4 sm:px-6" />
      <ProfileLayout
        className="pt-8 pb-12"
        aside={<SkeletonCard media lines={2} />}
        main={
          <>
            <SkeletonMatch />
            <SkeletonMatch />
            <SkeletonMatch />
          </>
        }
      />
      <Footer className="px-4 pb-6 sm:px-6" />
    </Backdrop>
  );
};

export default Loading;
