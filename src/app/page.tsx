import Footer from "@/components/layout/footer";
import SearchBar from "@/components/search/search-bar";
import Backdrop from "@/components/layout/backdrop";
import TopBar from "@/components/layout/top-bar";

const Home = () => {
  return (
    <Backdrop src="/images/beemo.jpg" credit="Beemo">
      <div className="page-column flex min-h-screen flex-col">
        {/* The hero search is the page, so the bar has none. */}
        <TopBar transparent search={false} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col items-center justify-center gap-6 outline-none">
          <h1 className="m-0 text-center font-display text-display-md leading-wordmark tracking-wordmark text-shadow-art font-expanded sm:text-display-lg">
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
