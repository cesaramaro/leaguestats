import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import Backdrop from "./backdrop";
import Footer from "./footer";
import TopBar, { type TopBarLink } from "./top-bar";

interface PageShellProps {
  children: ReactNode;
  /** The splash art behind the page. */
  src: string;
  /** Not-found and error pages: grey, blurred art, since no champion is known. */
  muted?: boolean;
  /** The TopBar's links, to mark the current page. */
  links?: TopBarLink[];
  /** Lays out the `main` (a flex container that fills the page). */
  className?: string;
}

/**
 * A page that's one message on the art: the TopBar, a `main` that fills the screen and the Footer.
 * The 404, not-found, error and About pages are this.
 */
const PageShell = ({ children, src, muted = false, links, className }: PageShellProps) => (
  <Backdrop src={src} muted={muted}>
    <div className="mx-auto flex min-h-screen max-w-page flex-col px-4 sm:px-6">
      <TopBar links={links} />
      <main id="main" tabIndex={-1} className={cx("flex flex-1 outline-none", className)}>
        {children}
      </main>
      <Footer className="pb-6" />
    </div>
  </Backdrop>
);

export default PageShell;
