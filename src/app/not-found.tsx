import Link from "next/link";
import NavBar from "@/components/ui/nav-bar";
import { BackgroundHome } from "@/components/ui/background-layer";

const NotFound = () => {
  return (
    <BackgroundHome imageSrc="/images/morgana.jpg">
      <div className="flex flex-col min-h-screen w-full">
        <NavBar />
        <div className="flex flex-col flex-1 justify-center items-center gap-6 font-Inter text-white">
          <p className="text-8xl font-black">404</p>
          <p className="text-2xl font-semibold">This page doesn&apos;t exist.</p>
          <Link href="/" className="text-xl underline underline-offset-4">
            Back home
          </Link>
        </div>
      </div>
    </BackgroundHome>
  );
};

export default NotFound;
