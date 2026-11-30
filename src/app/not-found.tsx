import Button from "@/components/atoms/button";
import Footer from "@/components/molecules/footer";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";

const NotFound = () => {
  return (
    <Backdrop src="/images/morgana.jpg" muted>
      <div className="mx-auto flex min-h-screen max-w-[1160px] flex-col px-4 sm:px-6">
        <TopBar />
        <main
          id="main"
          tabIndex={-1}
          className="flex flex-1 flex-col items-center justify-center gap-6 text-center outline-none"
        >
          <p className="m-0 font-display text-[96px] leading-none font-black text-hollow font-expanded">404</p>
          <h1 className="m-0 font-sans text-search text-ink-muted">This page doesn&apos;t exist.</h1>
          <Button href="/" variant="champ">
            Back home
          </Button>
        </main>
        <Footer className="pb-6" />
      </div>
    </Backdrop>
  );
};

export default NotFound;
