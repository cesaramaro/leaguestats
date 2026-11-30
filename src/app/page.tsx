import Footer from "@/components/molecules/footer";
import RecentChips from "@/components/molecules/recent-chips";
import SearchBar from "@/components/molecules/search-bar";
import TopBar from "@/components/templates/top-bar";
import { getFeatured } from "./featured";
import { FeaturedPicker, FeaturedSplash } from "./featured-splash";

/**
 * The launcher: text on the left and the featured splash on the right, under a `ground` scrim that
 * runs left to right on desktop (solid at the edge, gone by about 60%) and bottom up on phones, where
 * everything stacks over the lower half. Picking a splash swaps the art and re-tints the page.
 */
const Home = async () => {
  const featured = await getFeatured();
  return (
    <FeaturedSplash items={featured}>
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 -z-10 bg-[linear-gradient(0deg,var(--ground)_8%,color-mix(in_srgb,var(--ground)_70%,transparent)_55%,transparent_80%)] lg:bg-[linear-gradient(90deg,var(--ground)_0%,color-mix(in_srgb,var(--ground)_82%,transparent)_30%,transparent_62%),linear-gradient(0deg,var(--ground)_0%,transparent_26%)]"
      />
      <div className="mx-auto grid min-h-screen max-w-[1160px] grid-rows-[auto_1fr_auto] gap-4 px-4 sm:px-6">
        {/* The hero search is the page, so the bar has none. */}
        <TopBar transparent search={false} />
        <main
          id="main"
          tabIndex={-1}
          className="flex w-full max-w-[600px] flex-col items-start justify-end gap-4 pb-3 outline-none lg:justify-center lg:gap-5 lg:pb-6 lg:pl-[52px]"
        >
          <p className="m-0 font-sans text-overline text-champ uppercase text-shadow-art">League of Legends stats</p>
          <h1 className="m-0 -ml-1 font-display text-[76px] leading-[.84] font-black tracking-[-.05em] text-shadow-art font-expanded sm:text-[112px] lg:text-[128px]">
            {/* The space keeps "nerf this." two words for screen readers and copy-paste. */}
            nerf <br />
            this.
          </h1>
          <p className="m-0 mb-3 hidden font-sans text-lg leading-[26px] font-[450] text-ink-muted text-shadow-art sm:block">
            Rank, form and every game, painted by your main.
          </p>
          <SearchBar />
          <RecentChips />
          <FeaturedPicker className="mt-4 lg:hidden" />
        </main>
        <div className="flex flex-col gap-6 pb-6 lg:flex-row lg:items-end lg:justify-between lg:pl-[52px]">
          <Footer align="left" className="mx-0" />
          <FeaturedPicker align="end" className="hidden shrink-0 lg:flex" />
        </div>
      </div>
    </FeaturedSplash>
  );
};

export default Home;
