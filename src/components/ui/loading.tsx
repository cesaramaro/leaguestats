import Skeleton from "@/components/atoms/skeleton";
import Footer from "@/components/molecules/footer";
import Backdrop from "@/components/templates/backdrop";
import ProfileLayout from "@/components/templates/profile-layout";
import TopBar from "@/components/templates/top-bar";

/** The profile in skeletons while it loads. The not-found screen is its own page (not-found.tsx). */
const Loading = () => {
  return (
    <Backdrop fade>
      <Skeleton variant="bar" label="Loading the profile" className="fixed inset-x-0 top-0 z-50" />
      <TopBar search={{ keepFromPath: true }} className="mx-auto max-w-[1160px] px-4 sm:px-6" />
      <ProfileLayout
        className="pt-8 pb-12"
        aside={<Skeleton variant="card" media lines={2} />}
        main={
          <>
            <Skeleton variant="match" />
            <Skeleton variant="match" />
            <Skeleton variant="match" />
          </>
        }
      />
      <Footer className="px-4 pb-6 sm:px-6" />
    </Backdrop>
  );
};

export default Loading;
