"use client";

import { usePathname } from "next/navigation";
import { useActionState, useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import Icon from "@/components/atoms/icon";
import Spinner from "@/components/atoms/spinner";
import { cx } from "@/lib/cx";
import { readRecentSearches, type RecentSearch } from "@/lib/recent-searches";
import { REGIONS, isRegion, type Region } from "@/lib/riot/regions";
import { parseRiotId, regionFromTag } from "@/lib/riot/riot-id";
import type { SearchState } from "@/lib/search";
import { searchSummoner } from "@/lib/search-action";
import { tintStyle } from "@/lib/tint";

const OVERLINE = "font-sans text-overline uppercase text-ink-faint";

/** The Riot ID and region in a profile URL (`/euw/Name-TAG`), to keep the query on a not-found page. */
function searchFromPath(path: string): SearchState | null {
  const [, region, slug] = path.split("/");
  if (!region || !slug || !isRegion(region)) {
    return null;
  }
  try {
    const id = parseRiotId(decodeURIComponent(slug), region, "url");
    return id ? { summoner: `${id.gameName}#${id.tagLine}`, region } : null;
  } catch {
    return null;
  }
}

/** Whether a key press happened while typing somewhere, where "/" is just a slash. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

interface SearchBarProps {
  /** `lg` for the home hero; `sm` for a page's own search. */
  size?: "lg" | "sm";
  /** The compact bar inside the TopBar. */
  inline?: boolean;
  /** Starts with this query… */
  defaultValue?: string;
  defaultRegion?: Region;
  /** …or with the Riot ID in the current profile URL, so a not-found page keeps what was searched. */
  keepFromPath?: boolean;
  /** Focuses the search when "/" is pressed anywhere on the page. One search per page should have it. */
  shortcut?: boolean;
  placeholder?: string;
  /** Re-tints the bar (a hex color). */
  tint?: string;
  className?: string;
}

/**
 * The forgiving Riot ID search. It posts to a server action, so it works before JavaScript loads (or
 * without it), and a search that can't go anywhere comes back with the input kept and the reason.
 * With JavaScript it also:
 *
 * - suggests recent profiles while typing, in a combobox (arrow keys, Enter, Escape); a profile is
 *   remembered once it loads (RememberSearch), so a Riot ID that wasn't found is never suggested;
 * - reads the region from the tag (`#EUW` picks EUW) and says so;
 * - says which tag it will assume when there's no `#tag`;
 * - is one keystroke away (`/`).
 *
 * Only `#` splits the name from the tag: dashes belong to names.
 */
const SearchBar = ({
  size = "lg",
  inline = false,
  defaultValue,
  defaultRegion,
  keepFromPath = false,
  shortcut = true,
  placeholder,
  tint,
  className,
}: SearchBarProps) => {
  const pathname = usePathname();
  const [initial] = useState<SearchState>(() => {
    const fromPath = keepFromPath ? searchFromPath(pathname) : null;
    return {
      summoner: defaultValue ?? fromPath?.summoner ?? "",
      region: defaultRegion ?? fromPath?.region ?? "na",
    };
  });
  const [state, action, pending] = useActionState(searchSummoner, initial);
  const [value, setValue] = useState(state.summoner);
  const [region, setRegion] = useState<Region>(isRegion(state.region) ? state.region : "na");
  const [note, setNote] = useState("");
  // The region picked before a tag changed it, to go back to when the tag stops naming a region.
  const [untagged, setUntagged] = useState<Region | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [recents, setRecents] = useState<RecentSearch[]>([]);
  const [shown, setShown] = useState(state);
  const input = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const id = useId();

  // A search that came back (it couldn't go anywhere) brings its input and region with it.
  if (shown !== state) {
    setShown(state);
    setValue(state.summoner);
    if (isRegion(state.region)) {
      setRegion(state.region);
    }
  }

  useEffect(() => {
    if (!shortcut) {
      return;
    }
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "/" && !event.defaultPrevented && !typing(event.target)) {
        event.preventDefault();
        input.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
    };
  }, [shortcut]);

  const needle = value.trim().toLowerCase();
  const suggestions = recents.filter((r) => !needle || r.riotId.toLowerCase().includes(needle)).slice(0, 5);
  const options = suggestions.length + (needle ? 1 : 0);
  const listOpen = open && options > 0;
  const missingTag = needle.length > 2 && !value.includes("#");
  const small = size === "sm" || inline;

  const change = (next: string) => {
    setValue(next);
    setOpen(true);
    setActive(-1);
    const tagged = regionFromTag(next);
    if (tagged && tagged !== region) {
      setUntagged(untagged ?? region);
      setRegion(tagged);
      setNote(`Region set to ${tagged.toUpperCase()} from the tag.`);
    } else if (!tagged) {
      // "#TR" picked TR, but "#TRASH" names no region: back to the one picked before.
      if (untagged) {
        setRegion(untagged);
        setUntagged(null);
      }
      setNote("");
    }
  };

  const choose = (search: RecentSearch) => {
    if (pending) {
      return; // the search already on its way would be sent twice
    }
    flushSync(() => {
      setValue(search.riotId);
      setRegion(search.region);
      setOpen(false);
      setActive(-1);
    });
    form.current?.requestSubmit();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      if (options > 0) {
        setActive((was) => (event.key === "ArrowDown" ? (was + 1) % options : was <= 0 ? options - 1 : was - 1));
      }
    } else if (event.key === "Escape") {
      setOpen(false);
      setActive(-1);
    } else if (event.key === "Enter" && listOpen) {
      const pick = suggestions[active];
      if (pick) {
        event.preventDefault();
        choose(pick);
      } else {
        setOpen(false);
      }
    }
  };

  const hint =
    note ||
    (missingTag
      ? `No #tag, so we'll try #${REGIONS[region].tag}. Add yours after the name, like Midnights TS#7777.`
      : "");
  const option = (on: boolean) =>
    cx(
      "flex h-10 cursor-pointer items-center gap-3 rounded-md px-3 text-sm pointer-coarse:h-11",
      on ? "bg-fill-hover text-ink" : "text-ink-muted hover:bg-fill hover:text-ink",
    );

  return (
    <form
      ref={form}
      action={action}
      role="search"
      style={tintStyle(tint)}
      className={cx("@container flex w-full max-w-[600px] flex-col gap-2.5 font-sans", className)}
    >
      <div
        className={
          inline
            ? "relative flex h-[42px] items-center gap-2 rounded-md bg-fill pr-1 pl-3 text-sm shadow-[inset_0_0_0_1px_var(--glass-edge)] focus-within:bg-surface focus-within:shadow-[0_0_0_2px_var(--champ)] hover:bg-fill-hover"
            : cx(
                "glass lit-edge relative flex items-center rounded-lg pr-2 focus-within:shadow-[var(--shadow-card),0_0_0_2px_var(--champ)]",
                size === "sm"
                  ? "h-[52px] gap-2 pl-4 text-[15px] leading-5 font-medium"
                  : "h-14 gap-3 pl-4 text-base @md:h-16 @md:pl-5 @md:text-search",
              )
        }
      >
        <Icon name="search" size={small ? 15 : 18} className="text-ink-faint" />
        {/* Keyed by the count of searches that came back, so the field remounts after each one and,
            when it couldn't go anywhere, takes focus to be fixed (server-rendered too, without JS). */}
        <input
          key={state.attempt}
          autoFocus={Boolean(state.error)}
          ref={input}
          id={`${id}-input`}
          name="summoner"
          type="text"
          value={value}
          onChange={(event) => {
            change(event.target.value);
          }}
          onKeyDown={onKeyDown}
          onFocus={() => {
            setRecents(readRecentSearches());
            setOpen(true);
          }}
          onBlur={() => {
            setOpen(false);
            setActive(-1);
          }}
          required
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder ?? (small ? "name#tag…" : "Search a Riot ID, name#tag…")}
          aria-label="Riot ID"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={listOpen}
          aria-controls={`${id}-list`}
          aria-activedescendant={listOpen && active >= 0 ? `${id}-option-${active}` : undefined}
          aria-describedby={`${id}-hint ${id}-error`}
          aria-invalid={state.error ? true : undefined}
          className="min-w-0 flex-1 border-0 bg-transparent font-semibold text-ink outline-none placeholder:font-[450] placeholder:text-ink-faint"
        />
        {shortcut && !value && !small ? (
          <kbd
            title="Press / to search"
            className="chamfer cut-xs hidden h-[22px] min-w-[22px] place-items-center bg-fill px-1.5 font-mono text-xs leading-none text-ink-faint @sm:inline-grid"
          >
            /
          </kbd>
        ) : null}
        <label
          className={cx(
            "chamfer cut-sm relative inline-flex cursor-pointer items-center gap-1.5 bg-fill px-2.5 font-mono text-xs leading-none text-ink-muted uppercase focus-within:shadow-[inset_0_0_0_2px_var(--champ)] hover:bg-fill-hover hover:text-ink pointer-coarse:h-9",
            inline ? "h-7" : "h-8",
          )}
        >
          {region}
          <span aria-hidden className="h-0 w-0 border-x-4 border-t-[5px] border-x-transparent border-t-current" />
          <select
            name="region"
            aria-label="Region"
            value={region}
            onChange={(event) => {
              if (isRegion(event.target.value)) {
                setRegion(event.target.value);
                setUntagged(null);
                setNote("");
              }
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          >
            {Object.entries(REGIONS).map(([code, r]) => (
              <option key={code} value={code}>
                {code.toUpperCase()} — {r.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          aria-label="Search"
          disabled={pending}
          className={cx(
            "chamfer grid place-items-center border-0 bg-champ text-champ-ink [--focus-ring:var(--champ-ink)] hover:brightness-110 disabled:cursor-wait",
            inline
              ? "cut-sm size-[34px]"
              : size === "sm"
                ? "cut-sm h-[38px] w-10"
                : "cut-md h-10 w-11 @md:h-12 @md:w-[52px]",
          )}
        >
          {pending ? <Spinner size={small ? 13 : 15} /> : <Icon name="search" size={small ? 14 : 16} />}
        </button>

        <ul
          id={`${id}-list`}
          role="listbox"
          aria-label="Suggestions"
          hidden={!listOpen}
          className="absolute top-[calc(100%+8px)] right-0 left-0 z-30 m-0 list-none rounded-lg bg-surface p-1.5 shadow-[inset_0_0_0_1px_var(--glass-edge),var(--shadow-card-hover)] animate-rise"
        >
          {suggestions.length > 0 ? (
            <li role="presentation" className={cx(OVERLINE, "px-3 pt-1.5 pb-1")}>
              {needle ? "Matches" : "Recent"}
            </li>
          ) : null}
          {suggestions.map((s, i) => {
            const [name, tag] = s.riotId.split("#");
            return (
              <li
                key={`${s.region}/${s.riotId}`}
                id={`${id}-option-${i}`}
                role="option"
                aria-selected={i === active}
                className={option(i === active)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  choose(s);
                }}
              >
                <Icon name="clock" size={13} className="text-ink-faint" />
                <span className="min-w-0 flex-1 truncate font-semibold">
                  {name}
                  {tag ? <span className="ml-0.5 font-mono text-xs font-medium text-ink-faint">#{tag}</span> : null}
                </span>
                <span className="font-mono text-[11px] text-ink-faint uppercase">{s.region}</span>
              </li>
            );
          })}
          {needle ? (
            <li
              id={`${id}-option-${suggestions.length}`}
              role="option"
              aria-selected={active === suggestions.length}
              className={cx(
                option(active === suggestions.length),
                suggestions.length > 0 && "mt-1 rounded-t-none shadow-[inset_0_1px_0_var(--line)]",
              )}
              onMouseDown={(event) => {
                event.preventDefault();
                setOpen(false);
                if (!pending) {
                  form.current?.requestSubmit();
                }
              }}
            >
              <Icon name="search" size={13} className="text-champ" />
              <span className="min-w-0 flex-1 truncate">
                Search <b className="font-semibold text-ink">{value.trim()}</b> in{" "}
                <b className="font-semibold text-ink">{region.toUpperCase()}</b>
              </span>
            </li>
          ) : null}
        </ul>
      </div>

      <p
        id={`${id}-hint`}
        aria-live="polite"
        className={cx(
          "m-0 px-1 font-mono text-data-sm text-shadow-art",
          note ? "text-champ" : "text-ink-muted",
          !hint && "sr-only",
        )}
      >
        {hint || "Type a Riot ID: name#tag."}
      </p>
      <p
        id={`${id}-error`}
        role="alert"
        className={cx("m-0 px-1 text-label text-ink text-shadow-art", !state.error && "sr-only")}
      >
        {state.error}
      </p>
    </form>
  );
};

export default SearchBar;
