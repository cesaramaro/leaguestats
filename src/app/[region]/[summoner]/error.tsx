"use client";

import { startTransition, useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/atoms/button";
import Footer from "@/components/molecules/footer";
import Notice from "@/components/molecules/notice";
import EmptyState from "@/components/organisms/empty-state";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";

/** How long before the page tries again by itself, and how many times it does before leaving it to the player. */
const RETRY_IN_MS = 30_000;
const AUTO_RETRIES = 5;

const inRetryWait = () => Date.now() + RETRY_IN_MS;

interface ProfileErrorProps {
  reset: () => void;
}

/**
 * Riot was busy or down, or something else broke. Not the same as "no such player" (that's
 * not-found.tsx): this says it's on League's side, and tries again by itself.
 */
const ProfileError = ({ reset }: ProfileErrorProps) => {
  const router = useRouter();
  // When the next try is due, and the clock the countdown is read from (it ticks once a second).
  const [due, setDue] = useState(inRetryWait);
  const [now, setNow] = useState(due - RETRY_IN_MS);
  const seconds = Math.max(1, Math.ceil((due - now) / 1000));
  const [retries, setRetries] = useState(0);
  const auto = retries < AUTO_RETRIES;
  const [toast, setToast] = useState(true);

  // The error came from the server render, so fetch the page again before re-rendering it.
  const retry = () => {
    // Each try, by hand or by itself, starts the wait over.
    setDue(inRetryWait());
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  // Once a second: move the countdown, and when the try is due, try again by itself (a few times,
  // then leave it to the player). It reads the real clock, so a late or batched tick still counts.
  const tick = useEffectEvent(() => {
    const time = Date.now();
    setNow(time);
    if (auto && time >= due) {
      setRetries((n) => n + 1);
      retry();
    }
  });
  useEffect(() => {
    const timer = setInterval(tick, 1000);
    return () => {
      clearInterval(timer);
    };
  }, []);

  return (
    <Backdrop src="/images/vex.jpg" muted>
      <div className="mx-auto flex min-h-screen max-w-[1160px] flex-col px-4 sm:px-6">
        <TopBar search={{ keepFromPath: true }} />
        <main id="main" tabIndex={-1} className="flex flex-1 flex-col justify-center py-12 outline-none">
          <h1 className="sr-only">This profile didn&apos;t load</h1>
          <EmptyState
            code="afk"
            title="League's servers aren't answering"
            actions={
              <>
                <Button variant="champ" onClick={retry}>
                  Try again
                </Button>
                <Button variant="ghost" href="/">
                  Back home
                </Button>
              </>
            }
          >
            <p className="m-0">
              It&apos;s not you: League&apos;s servers are busy or down, or something broke on our end, so we
              couldn&apos;t read this profile.{" "}
              {/* Not live: a countdown read out every second would drown everything else. */}
              <span>{auto ? `We'll try again in ${seconds}s.` : "Try again in a bit."}</span>
            </p>
          </EmptyState>
        </main>
        <Footer className="pb-6" />
      </div>
      {toast ? (
        <div className="fixed right-4 bottom-4 z-40 sm:right-6 sm:bottom-6">
          <Notice
            tone="error"
            title="The profile didn't load"
            floating
            onClose={() => {
              setToast(false);
            }}
          >
            League&apos;s servers didn&apos;t answer.
          </Notice>
        </div>
      ) : null}
    </Backdrop>
  );
};

export default ProfileError;
