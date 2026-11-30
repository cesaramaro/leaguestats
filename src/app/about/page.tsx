import type { Metadata } from "next";
import Footer from "@/components/molecules/footer";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";

export const metadata: Metadata = { title: "About" };

const About = () => {
  return (
    <Backdrop src="/images/ahri.jpg">
      <div className="mx-auto flex min-h-screen max-w-[1160px] flex-col px-4 sm:px-6">
        <TopBar links={[{ label: "About", href: "/about", active: true }]} className="pt-4" />
        <main id="main" tabIndex={-1} className="flex flex-1 items-center justify-center outline-none">
          <h1 className="m-0 text-center font-display text-title text-shadow-art font-expanded sm:text-[56px] sm:leading-none">
            about
          </h1>
        </main>
        <Footer className="pb-6" />
      </div>
    </Backdrop>
  );
};

export default About;
