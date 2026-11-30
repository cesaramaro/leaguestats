import type { Metadata } from "next";
import NavBar from "@/components/ui/nav-bar";
import Footer from "@/components/ui/footer";
import { BackgroundHome } from "@/components/ui/background-layer";

export const metadata: Metadata = { title: "About" };

const About = () => {
  return (
    <BackgroundHome imageSrc="/images/ahri.jpg">
      <div className="grid grid-cols-1 grid-rows-3 h-screen w-screen min-h-screen overflow-hidden" id="home">
        <header>
          <NavBar />
        </header>
        <p className="font-Inter text-8xl font-black text-white text-center">🧍‍♂️ about 💅 </p>
        <footer className="flex row-start-3 items-end place-content-center p-5">
          <Footer />
        </footer>
      </div>
    </BackgroundHome>
  );
};

export default About;
