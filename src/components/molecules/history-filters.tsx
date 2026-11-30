"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Avatar from "@/components/atoms/avatar";
import Button from "@/components/atoms/button";
import Icon from "@/components/atoms/icon";
import { cx } from "@/lib/cx";
import { useDismiss } from "./use-dismiss";

interface FilterOption {
  value: string;
  label: string;
  count?: number;
  /** A champion square, for the champion filter. */
  src?: string;
}

export interface Filter {
  /** Names the filter (and its URL parameter): "champ", "role", "result". */
  id: string;
  label: string;
  options: FilterOption[];
  /** The selected values. */
  value: string[];
  onChange: (value: string[]) => void;
  /** Adds a search box (for long lists, like champions). */
  searchable?: boolean;
}

/** One filter's button and menu of checkboxes. Escape closes it and returns focus to the button. */
const FilterMenu = ({ label, options, value, onChange, searchable = false }: Filter) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  // Tabbing or clicking away closes the menu.
  const onBlur = useDismiss(root, open, () => {
    setOpen(false);
  });
  const shown = options.filter((o) => !query || o.label.toLowerCase().includes(query.toLowerCase()));
  return (
    <div
      ref={root}
      className="relative"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={onBlur}
    >
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          setOpen((was) => !was);
        }}
        className={cx(
          "chamfer cut-sm inline-flex h-9 cursor-pointer items-center gap-2 border-0 px-3 font-sans text-label whitespace-nowrap pointer-coarse:h-10",
          value.length > 0 ? "bg-champ/15 text-ink" : "bg-fill text-ink-muted hover:bg-fill-hover hover:text-ink",
        )}
      >
        {label}
        {value.length > 0 ? (
          <span className="chamfer cut-xs grid h-[18px] min-w-[18px] place-items-center bg-champ px-1 font-mono text-[10px] leading-none text-champ-ink">
            {value.length}
          </span>
        ) : null}
        <span
          aria-hidden
          className={cx(
            "h-0 w-0 border-x-4 border-t-[5px] border-x-transparent border-t-current transition-transform duration-200",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? (
        <div
          id={id}
          role="group"
          aria-label={`${label} filter`}
          className="absolute top-[calc(100%+8px)] left-0 z-30 w-[min(17rem,calc(100vw-2rem))] animate-rise rounded-lg bg-surface p-1.5 shadow-[inset_0_0_0_1px_var(--glass-edge),var(--shadow-card-hover)]"
        >
          {searchable ? (
            <div className="mb-1 flex h-9 items-center gap-2 rounded-md bg-fill px-2.5">
              <Icon name="search" size={13} className="text-ink-faint" />
              <input
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                }}
                placeholder={`Find a ${label.toLowerCase()}`}
                aria-label={`Find a ${label.toLowerCase()}`}
                className="min-w-0 flex-1 border-0 bg-transparent text-sm text-ink outline-none placeholder:text-ink-faint"
              />
            </div>
          ) : null}
          <ul className="m-0 max-h-64 list-none overflow-y-auto p-0">
            {shown.map((o) => {
              const on = value.includes(o.value);
              return (
                <li key={o.value}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => {
                      onChange(on ? value.filter((v) => v !== o.value) : [...value, o.value]);
                    }}
                    className={cx(
                      "flex h-10 w-full cursor-pointer items-center gap-3 rounded-md border-0 bg-transparent px-2.5 text-left font-sans text-sm focus-visible:shadow-[inset_0_0_0_2px_var(--champ)] focus-visible:outline-none pointer-coarse:h-11",
                      on ? "text-ink" : "text-ink-muted hover:bg-fill hover:text-ink",
                    )}
                  >
                    <span
                      className={cx(
                        "chamfer cut-xs grid size-4 shrink-0 place-items-center",
                        on ? "bg-champ text-champ-ink" : "shadow-[inset_0_0_0_1.5px_var(--ink-faint)]",
                      )}
                    >
                      {on ? <Icon name="check" size={10} /> : null}
                    </span>
                    {o.src ? <Avatar name={o.label} src={o.src} size={24} frame={false} /> : null}
                    <span className="min-w-0 flex-1 truncate font-semibold">{o.label}</span>
                    {o.count === undefined ? null : (
                      <span className="font-mono text-[11px] text-ink-faint">{o.count}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          {value.length > 0 ? (
            <div className="mt-1 flex justify-end pt-1 shadow-[inset_0_1px_0_var(--line)]">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  onChange([]);
                }}
              >
                Clear
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
};

interface HistoryFiltersProps {
  /** Usually the queue Tabs. */
  tabs?: ReactNode;
  filters: Filter[];
  /** What's shown, in mono ("Games 21–40 of 105"); announced when it changes. */
  summary?: string;
  onClear?: () => void;
  className?: string;
}

/**
 * History's filters: the queue tabs, a menu per filter (champion, role, result), and the active
 * choices as removable pills. The page keeps their state in the URL (`?champ=ahri&role=mid`).
 */
const HistoryFilters = ({ tabs, filters, summary, onClear, className }: HistoryFiltersProps) => {
  const active = filters.flatMap((f) =>
    f.value.map((v) => ({ filter: f, value: v, label: f.options.find((o) => o.value === v)?.label ?? v })),
  );
  return (
    <div className={cx("flex flex-col gap-3", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {tabs}
        <span aria-live="polite" className="font-mono text-data text-ink-muted">
          {summary}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <FilterMenu key={f.id} {...f} />
        ))}
        {active.length > 0 ? <span aria-hidden className="mx-1 hidden h-6 w-px bg-line sm:block" /> : null}
        {active.map(({ filter, value, label }) => (
          <button
            key={`${filter.id}/${value}`}
            type="button"
            aria-label={`Remove ${label} filter`}
            onClick={() => {
              filter.onChange(filter.value.filter((v) => v !== value));
            }}
            className="chamfer cut-sm inline-flex h-7 cursor-pointer items-center gap-1.5 border-0 bg-champ pr-2 pl-2.5 font-sans text-xs font-semibold text-champ-ink [--focus-ring:var(--champ-ink)] pointer-coarse:h-9"
          >
            {label}
            <Icon name="close" size={10} />
          </button>
        ))}
        {active.length > 0 && onClear ? (
          <Button size="sm" variant="ghost" onClick={onClear}>
            Clear all
          </Button>
        ) : null}
      </div>
    </div>
  );
};

export default HistoryFilters;
