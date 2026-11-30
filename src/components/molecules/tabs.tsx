import Link from "next/link";
import { cx } from "@/lib/cx";

interface TabItem {
  label: string;
  value: string;
  /** How many games (or whatever) this filter would show. */
  count?: number;
}

interface TabsProps {
  /** Names the filter for screen readers ("Queue"). */
  label: string;
  items: TabItem[];
  /** The selected value; defaults to the first item. */
  value?: string;
  /** The query parameter the tabs set. */
  param?: string;
  /** The page's other query parameters, kept on every link. */
  query?: Record<string, string>;
}

/**
 * Segmented tabs that filter within a section (queue, for example). Each one is a link that sets a
 * query parameter (`?queue=solo`), so filters work without JavaScript and survive a reload. Sections
 * themselves use ProfileNav's underline tabs instead; the two are never mixed.
 */
const Tabs = ({ label, items, value, param = "queue", query = {} }: TabsProps) => {
  const selected = value ?? items[0]?.value;
  return (
    <nav
      aria-label={label}
      className="glass-plain scrollbar-none inline-flex max-w-full gap-0.5 overflow-x-auto rounded-md p-[3px] shadow-[inset_0_0_0_1px_var(--glass-edge)]"
    >
      {items.map((item) => {
        const on = item.value === selected;
        return (
          <Link
            key={item.value}
            href={{ query: { ...query, [param]: item.value } }}
            scroll={false}
            aria-current={on ? "true" : undefined}
            className={cx(
              "chamfer cut-sm inline-flex h-8 items-center gap-1.5 px-3 font-sans text-label whitespace-nowrap no-underline pointer-coarse:h-10",
              on ? "bg-surface-raised text-ink" : "bg-transparent text-ink-faint hover:text-ink",
            )}
          >
            {item.label}
            {item.count === undefined ? null : (
              <span className={cx("font-mono text-[11px] leading-none", on ? "text-champ" : "text-ink-faint")}>
                {item.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};

export default Tabs;
