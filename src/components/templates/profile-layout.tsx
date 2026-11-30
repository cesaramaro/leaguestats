import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

interface ProfileLayoutProps {
  /** The side cards: rank, form, champions, teammates. */
  aside: ReactNode;
  /** The main column: the LP chart, filters and matches. */
  main: ReactNode;
  /** The id the skip link jumps to. */
  mainId?: string;
  className?: string;
}

/**
 * A profile's body inside the page shell. Phones: one column, main first. Tablets (`md`): the side
 * cards two-up above the main column. Desktop (`lg`): a 320px aside next to the main column. The
 * aside comes first in the source, as it shows from `md` up, so the tab order follows what's seen;
 * only phones reorder, to put the games first.
 */
const ProfileLayout = ({ aside, main, mainId = "main", className }: ProfileLayoutProps) => (
  <div
    className={cx(
      "mx-auto grid w-full max-w-[1160px] gap-5 px-4 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start",
      className,
    )}
  >
    <aside className="order-2 grid min-w-0 content-start gap-5 md:order-none md:grid-cols-2 lg:grid-cols-1">
      {aside}
    </aside>
    <main id={mainId} tabIndex={-1} className="order-1 flex min-w-0 flex-col gap-3 outline-none md:order-none">
      {main}
    </main>
  </div>
);

export default ProfileLayout;
