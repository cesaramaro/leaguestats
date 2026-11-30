import Footer from "@/components/molecules/footer";
import SearchBar from "@/components/molecules/search-bar";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";

const Home = () => {
  return (
    <Backdrop src="/images/beemo.jpg" credit="Beemo">
      <div className="mx-auto flex min-h-screen max-w-[1160px] flex-col px-4 sm:px-6">
        {/* The hero search is the page, so the bar has none. */}
        <TopBar transparent search={false} className="pt-4" />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col items-center justify-center gap-6 outline-none">
          <h1 className="m-0 text-center font-display text-[64px] leading-[0.82] font-black tracking-[-.045em] text-shadow-art font-expanded sm:text-[96px]">
            nerf this.
          </h1>
          <SearchBar />
        </main>
        <Footer className="pb-6" />
      </div>
    </Backdrop>
  );
};

export default Home;
