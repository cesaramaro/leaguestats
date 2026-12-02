import Skeleton from "@/components/atoms/skeleton";
import Footer from "@/components/molecules/footer";
import Notice from "@/components/molecules/notice";
import Backdrop from "@/components/templates/backdrop";
import ProfileLayout from "@/components/templates/profile-layout";
import TopBar from "@/components/templates/top-bar";

const SHELL = "mx-auto w-full max-w-[1160px] px-4 sm:px-6";

/**
 * The profile in skeletons while it loads, in the Summary's own layout: the hero and its strip, the
 * section tabs, the side cards and three match rows, with the loading bar on top and a notice that
 * says what's happening. Never a lone spinner. The not-found screen is its own page.
 *
 * Without JavaScript the profile that streams in after this can't take its place (React swaps it in
 * with a script), so a noscript refresh reloads the page with `nojs` added to its query, which
 * renders it in one piece.
 */
const escapeAttribute = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

interface LoadingProps {
  reload?: string;
}

const Loading = ({ reload = "?nojs" }: LoadingProps) => (
  <>
    {/* `reload` comes from the URL, so it's escaped for the attribute it goes into. */}
    <noscript
      dangerouslySetInnerHTML={{ __html: `<meta http-equiv="refresh" content="0;url=${escapeAttribute(reload)}">` }}
    />
    <Backdrop fade>
      <Skeleton variant="bar" label="Loading the profile" className="fixed inset-x-0 top-0 z-50" />
      <TopBar search={{ keepFromPath: true }} className={SHELL} />
      <div className={`${SHELL} mt-16 mb-5 sm:mt-24 lg:mt-[110px]`}>
        <Skeleton variant="hero" />
      </div>
      <div className={SHELL}>
        <div className="h-14 shadow-[inset_0_-1px_0_var(--line)]" />
      </div>
      <ProfileLayout
        className="pt-5 pb-12"
        aside={
          <>
            <Skeleton variant="card" media lines={2} />
            <Skeleton variant="card" lines={1} />
            <Skeleton variant="card" rows lines={3} />
          </>
        }
        main={
          <>
            <Skeleton width={260} height={38} />
            <Skeleton variant="match" />
            <Skeleton variant="match" />
            <Skeleton variant="match" />
          </>
        }
      />
      <Footer className="px-4 pb-6 sm:px-6" />
      <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
        <Notice tone="update" loading floating>
          Loading the last 10 games…
        </Notice>
      </div>
    </Backdrop>
  </>
);

export default Loading;
