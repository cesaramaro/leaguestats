import SearchBar from "@/components/molecules/search-bar";
import GitHub from "@/assets/icons/github-icon.svg";
import HomeIcon from "@/assets/icons/home-icon.svg";
import InfoIcon from "@/assets/icons/info-icon.svg";
import Card from "./card";
import Link from "next/link";

/**==============================================
 * *                   INFO
 * Reusable component for navagation on narrower screen
 * Stays fixed to the top
 * Contained withing a Header as big as screen
 * Takes the page tint from Card (the --tint CSS variable)
 *=============================================**/

const IconNavBar = () => {
  return (
    <Card className="flex font-black text-2xl h-[5rem] justify-between">
      <p className="text-white text-center"> nt. </p>
      <Link href="/" className=" text-white">
        <HomeIcon height="2rem" />
      </Link>
      <Link href="/about" className=" text-white">
        <InfoIcon height="2rem" />
      </Link>
      <Link href="https://github.com/cesaramaro/leaguestats" className="text-white">
        <GitHub height="2rem" />
      </Link>
    </Card>
  );
};

const NavBarWSearch = () => {
  return (
    <nav className="flex place-content-center py-6 gap-6 w-[67rem] z-10">
      <div className="w-[18.75rem]">
        <IconNavBar />
      </div>
      <div className="w-[43.75rem]">
        <SearchBar size="sm" keepFromPath />
      </div>
    </nav>
  );
};

export default NavBarWSearch;
