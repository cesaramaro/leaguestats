import PageShell from "@/components/layout/page-shell";
import MissingPlayer from "./missing-player";

/** No player with that Riot ID on that server. The search keeps what was typed, to fix it. */
const SummonerNotFound = () => (
  <PageShell src="/images/vex.jpg" muted className="flex-col justify-center py-12">
    <h1 className="sr-only">Summoner not found</h1>
    <MissingPlayer />
  </PageShell>
);

export default SummonerNotFound;
