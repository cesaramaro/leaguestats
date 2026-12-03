import { cx } from "@/lib/cx";

interface CaretProps {
  /** Points up, for a menu that's open. */
  flipped?: boolean;
}

/** The small triangle on a button that opens a menu or a select. */
const Caret = ({ flipped = false }: CaretProps) => (
  <span
    aria-hidden
    className={cx(
      "size-0 border-x-4 border-t-4 border-x-transparent border-t-current transition-transform duration-200",
      flipped && "rotate-180",
    )}
  />
);

export default Caret;
