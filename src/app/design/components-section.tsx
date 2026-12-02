import GlassCard from "@/components/ui/glass-card";
import Footer from "@/components/layout/footer";
import FormGuide from "@/components/profile/form-guide";
import KDA from "@/components/match-history/kda";
import Notice from "@/components/ui/notice";
import SearchBar from "@/components/search/search-bar";
import ShareMenu from "@/components/profile/share-menu";
import SplashPicker from "@/components/home/splash-picker";
import StatList from "@/components/ui/stat-list";
import StatStrip from "@/components/profile/stat-strip";
import Tabs from "@/components/ui/tabs";
import { FiltersDemo, ToastDemo } from "./component-demos";
import Section from "./section";

/** Every component, as it sits on a page. */
const ComponentsSection = () => (
  <>
    <Section title="SearchBar" id="search">
      <SearchBar shortcut={false} />
      <SearchBar size="sm" shortcut={false} defaultValue="wave-cleared" defaultRegion="euw" />
      <div className="max-w-140">
        <SearchBar inline shortcut={false} />
      </div>
    </Section>

    <Section title="StatStrip" id="strip">
      <StatStrip
        items={[
          { label: "Rank", value: "Plat II", sub: "79 LP to Plat I", media: "/images/rank/platinum.png" },
          { label: "Win rate", value: "55%", sub: "58W 47L", tone: "win" },
          { label: "KDA", value: "3.4", sub: "top 32% of plat", hint: "(kills + assists) / deaths, last 20 games." },
          { label: "CS/min", value: "6.8", sub: "212 per game", hint: "Creep score per minute." },
          { label: "Form", value: "W W L", sub: "3-game run", tone: "champ" },
        ]}
      />
    </Section>

    <Section title="Stats, KDA and form" id="stats">
      <div className="grid gap-5 md:grid-cols-3">
        <GlassCard className="flex-col">
          <KDA kills={12} deaths={3} assists={9} />
          <KDA kills={7} deaths={0} assists={11} />
          <StatList cs={212} minutes={31} gold={14_820} damage={186_400} kp={64} layout="grid" />
        </GlassCard>
        <GlassCard>
          <FormGuide results={["W", "W", "W", "L", "R", "W", "L", "L", "W", "W"]} />
        </GlassCard>
        <GlassCard className="flex-col">
          <StatList cs={98} minutes={0} gold={950} damage={600} kp={null} inline />
        </GlassCard>
      </div>
    </Section>

    <Section title="Tabs and HistoryFilters" id="tabs">
      <Tabs
        label="Queue"
        value="solo"
        items={[
          { label: "All", value: "all", count: 105 },
          { label: "Solo/Duo", value: "solo", count: 72 },
          { label: "Flex", value: "flex", count: 21 },
          { label: "ARAM", value: "aram", count: 12 },
        ]}
      />
      <FiltersDemo />
    </Section>

    <Section title="Notice" id="notice">
      <div className="grid gap-3 md:grid-cols-2">
        <Notice tone="update" loading title="Loading the last 20 games…" />
        <Notice tone="success" title="3 new games since yesterday" />
        <Notice tone="warn" title="League's servers are slow in NA">
          Your profile may be a few minutes behind.
        </Notice>
        <Notice tone="info">Updated 4m ago.</Notice>
      </div>
      <ToastDemo />
    </Section>

    <Section title="SplashPicker and ShareMenu" id="splash">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <SplashPicker
          items={[
            { name: "Ahri", skin: "Spirit Blossom", src: "/images/ahri.jpg", tint: "#e38c9c" },
            // No tint: Morgana keeps the default violet from the design tokens.
            { name: "Morgana", src: "/images/morgana.jpg" },
            { name: "Vex", src: "/images/vex.jpg", tint: "#9fd0ff" },
          ]}
        />
        <ShareMenu url="https://nerfthis.gg/na/Midnights%20TS-7777/match/NA1_1" />
      </div>
    </Section>

    <Section title="Footer" id="footer">
      <Footer patch="16.23.1" />
    </Section>
  </>
);

export default ComponentsSection;
