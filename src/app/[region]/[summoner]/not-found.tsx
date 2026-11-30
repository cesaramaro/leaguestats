import Footer from "@/components/molecules/footer";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";
import { REGIONS } from "@/lib/riot/regions";

/** No player with that Riot ID on that server. The search keeps what was typed, to fix it. */
const SummonerNotFound = () => {
  return (
    <Backdrop src="/images/vex.jpg" muted>
      <div className="mx-auto flex min-h-screen max-w-[1160px] flex-col px-4 sm:px-6">
        <TopBar search={{ keepFromPath: true }} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-center gap-4 py-12 outline-none">
          <h1 className="m-0 font-display text-title font-expanded">We couldn&apos;t find that summoner</h1>
          <p className="m-0 max-w-[60ch] text-body text-ink-muted">
            Check the Riot ID, including the #tag, or try another region.
          </p>
          <h2 className="m-0 mt-4 font-sans text-overline text-ink-faint uppercase">Regions</h2>
          <ul className="m-0 grid list-none gap-1 p-0 font-mono text-data text-ink-muted sm:grid-cols-2 lg:grid-cols-3">
            {Object.entries(REGIONS).map(([code, r]) => (
              <li key={code}>
                {code.toUpperCase()} ({r.name})
              </li>
            ))}
          </ul>
        </main>
        <Footer className="pb-6" />
      </div>
    </Backdrop>
  );
};

export default SummonerNotFound;
