import { REGIONS } from "@/lib/riot/regions";
import PageShell from "@/components/layout/page-shell";

/** No player with that Riot ID on that server. The search keeps what was typed, to fix it. */
const SummonerNotFound = () => {
  return (
    <PageShell src="/images/vex.jpg" muted className="flex-col justify-center gap-4 py-12">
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
    </PageShell>
  );
};

export default SummonerNotFound;
