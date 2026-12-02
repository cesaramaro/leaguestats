"use client";

import { useRouter } from "next/navigation";
import { createContext, use, useEffect, useState, useTransition, type ReactNode } from "react";
import Button from "@/components/atoms/button";
import Notice from "@/components/molecules/notice";

interface Toast {
  tone: "success" | "error";
  title: string;
  body: string;
}

interface RefreshState {
  pending: boolean;
  refresh: () => void;
}

const RefreshContext = createContext<RefreshState | null>(null);

/** How long a success toast stays. Errors stay until they're dismissed or retried. */
const SUCCESS_MS = 5000;

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * Refreshes a profile and says how it went. Every Refresh button inside shares one state, so the
 * hero's and the stuck tabs' buttons say "Refreshing…" together, and one toast at a time reports the
 * result at the bottom right: how many new games arrived, or why it couldn't refresh, with Retry.
 */
interface RefreshProviderProps {
  /** The IDs of the games on screen, newest first, to count the new ones after a refresh. */
  games: string[];
  /** Part of the profile didn't load (games or ranks): a refresh that ends like that says so. */
  incomplete?: boolean;
  children: ReactNode;
}

export const RefreshProvider = ({ games, incomplete = false, children }: RefreshProviderProps) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [before, setBefore] = useState<string[] | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);

  // A refresh just finished: compare the games now on screen with the ones before it.
  if (before && !pending) {
    const seen = new Set(before);
    const fresh = games.filter((id) => !seen.has(id)).length;
    setBefore(null);
    setToast(
      incomplete
        ? { tone: "error", title: "Part of it didn't load", body: "League's servers are busy. Try again in a minute." }
        : fresh > 0
          ? { tone: "success", title: plural(fresh, "new game"), body: "They're at the top of the list." }
          : { tone: "success", title: "Up to date", body: "No new games since the last look." },
    );
  }

  useEffect(() => {
    if (toast?.tone !== "success") {
      return;
    }
    const timer = setTimeout(() => {
      setToast(null);
    }, SUCCESS_MS);
    return () => {
      clearTimeout(timer);
    };
  }, [toast]);

  const refresh = () => {
    if (!navigator.onLine) {
      setToast({ tone: "error", title: "Couldn't refresh", body: "You're offline. Check your connection." });
      return;
    }
    setToast(null);
    setBefore(games);
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <RefreshContext value={{ pending, refresh }}>
      {children}
      {toast ? (
        <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
          <Notice
            tone={toast.tone}
            title={toast.title}
            floating
            action={toast.tone === "error" ? "Retry" : undefined}
            onAction={refresh}
            onClose={() => {
              setToast(null);
            }}
          >
            {toast.body}
          </Notice>
        </div>
      ) : null}
    </RefreshContext>
  );
};

interface RefreshButtonProps {
  className?: string;
}

/** Reads the profile again; "Refreshing…" while it works. Use inside a RefreshProvider. */
export const RefreshButton = ({ className }: RefreshButtonProps) => {
  const state = use(RefreshContext);
  if (!state) {
    throw new Error("RefreshButton needs a RefreshProvider");
  }
  return (
    <Button
      variant="champ"
      size="sm"
      icon="clock"
      loading={state.pending}
      onClick={state.refresh}
      className={className}
    >
      {state.pending ? "Refreshing…" : "Refresh"}
    </Button>
  );
};
