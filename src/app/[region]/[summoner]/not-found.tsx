import Footer from "@/components/molecules/footer";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";
import MissingPlayer from "./missing-player";

/** No player with that Riot ID on that server. The search keeps what was typed, to fix it. */
const SummonerNotFound = () => (
  <Backdrop src="/images/vex.jpg" muted>
    <div className="mx-auto flex min-h-screen max-w-[1160px] flex-col px-4 sm:px-6">
      <TopBar search={{ keepFromPath: true }} />
      <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-center py-12 outline-none">
        <h1 className="sr-only">Summoner not found</h1>
        <MissingPlayer />
      </main>
      <Footer className="pb-6" />
    </div>
  </Backdrop>
);

export default SummonerNotFound;
