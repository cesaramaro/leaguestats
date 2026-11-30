"use client";

import { useId, useRef, useState, type ReactNode } from "react";
import Button from "@/components/atoms/button";
import { useDismiss } from "./use-dismiss";

interface ShareMenuProps {
  /** The link to share. */
  url: string;
  /** A preview of what the link shows (the match share card). */
  card?: ReactNode;
  onCopy?: () => void;
}

/**
 * Shares a game: a Share button that opens a small panel with the link, a Copy button and what the
 * link shows. Escape closes it and returns focus to the button.
 */
const ShareMenu = ({ url, card, onCopy }: ShareMenuProps) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  // Tabbing or clicking away closes the panel.
  const onBlur = useDismiss(root, open, () => {
    setOpen(false);
  });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      onCopy?.();
    } catch {
      // No clipboard access (an old browser or a denied permission): the link is selectable instead.
      root.current?.querySelector("input")?.select();
    }
  };

  return (
    <div
      ref={root}
      className="relative"
      onBlur={onBlur}
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          root.current?.querySelector("button")?.focus();
        }
      }}
    >
      <Button
        size="sm"
        icon="share"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          setOpen((was) => !was);
          setCopied(false);
        }}
      >
        Share
      </Button>
      {open ? (
        <div
          id={id}
          role="dialog"
          aria-label="Share this game"
          className="absolute top-[calc(100%+8px)] right-0 z-30 flex w-[min(22rem,calc(100vw-2rem))] animate-rise flex-col gap-3 rounded-lg bg-surface p-3 shadow-[inset_0_0_0_1px_var(--glass-edge),var(--shadow-card-hover)]"
        >
          {card}
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={url}
              aria-label="Link to this game"
              onFocus={(event) => {
                event.target.select();
              }}
              className="h-9 min-w-0 flex-1 rounded-md border-0 bg-fill px-2.5 font-mono text-xs text-ink-muted outline-none focus:shadow-[0_0_0_2px_var(--champ)]"
            />
            <Button size="sm" variant="champ" icon={copied ? "check" : undefined} onClick={() => void copy()}>
              {copied ? "Copied" : "Copy link"}
            </Button>
          </div>
          <p className="m-0 font-sans text-xs leading-4 text-ink-faint">
            Anyone with the link sees this game&apos;s scoreboard, plus the card above when it&apos;s pasted in Discord
            or on socials.
          </p>
          <span role="status" className="sr-only">
            {copied ? "Link copied" : ""}
          </span>
        </div>
      ) : null}
    </div>
  );
};

export default ShareMenu;
