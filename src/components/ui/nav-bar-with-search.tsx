import SearchBar from "./search-bar";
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
 * Should Follow .card color can change
 *=============================================**/

const IconNavBar = (props: { color?: string }) => {
  return (
    <Card className="flex font-Inter font-black text-2xl h-80 justify-between" color={props.color}>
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

const NavBarWSearch = (props: { color?: string }) => {
  return (
    <nav className="flex flex-col md:flex-row place-content-center py-6 gap-4 xl:gap-6 w-full xl:w-1072 z-10">
      <div className="w-full md:w-300 md:shrink-0">
        <IconNavBar color={props.color} />
      </div>
      <div className="w-full md:flex-1 xl:w-700 xl:flex-none">
        <SearchBar color={props.color} />
      </div>
    </nav>
  );
};

export default NavBarWSearch;
