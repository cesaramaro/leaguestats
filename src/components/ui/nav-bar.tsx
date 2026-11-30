import Link from "next/link";
import LogoIcon from "@/assets/icons/logo-icon.svg";
import GitHub from "@/assets/icons/github-icon.svg";
import Card from "./card";

/**==============================================
 * *                   INFO
 * Reusable component for navigation top bar
 * Contains Navigation Bar and Github Icon  
 * Stays fixed to the top and takes up screen widht
 * Contained withing a nav and with fixed h-[1.25rem] height
 * Navigation bar takes up only space needed
 * for its content and keeps to the left
 * Navigation bar should follow .card
 * Github Icon keeps to the end separated..
 *=============================================**/

const NavBar = () => {
  return (
    <nav className="flex fixed w-full p-6 font-semibold text-2xl">
      <Card className="flex items-center h-[5rem] card">
        <Link href={"/"} className="h-10">
          <LogoIcon height="100%" />
        </Link>
        <Link href={"/"} className="px-6">
          Home
        </Link>
        <Link href={"/about"} className="">
          About
        </Link>
      </Card>

      <div className="flex items-center p-6 justify-end ml-auto">
        <a className=" text-white w-[2.5rem]" href="https://github.com/cesaramaro/leaguestats">
          <GitHub height="100%" />
        </a>
      </div>
    </nav>
  );
};

export default NavBar;
