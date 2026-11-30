import NavBar from "@/components/ui/nav-bar";
import SearchBar from "@/components/ui/search-bar";
import Footer from "@/components/ui/footer";
import { BackgroundHome } from "@/components/ui/background-layer";

const Home = () => {
  return (
    <BackgroundHome imageSrc="/images/beemo.jpg">
      <div className="grid grid-cols-1 grid-rows-3 h-screen w-screen min-h-screen overflow-hidden" id="home">
        <header>
          <NavBar />
        </header>
        <div className="flex flex-col row-start-2 justify-center place-items-center">
          <p className="font-Inter text-8xl font-black text-white pb-6">nerf this.</p>
          <span className="w-640">
            {" "}
            <SearchBar />{" "}
          </span>
        </div>
        <footer className="flex row-start-3 items-end place-content-center p-5">
          <Footer />
        </footer>
      </div>
    </BackgroundHome>
  );
};

export default Home;
