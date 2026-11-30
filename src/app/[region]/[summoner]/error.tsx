"use client";

import { startTransition, useEffect, useEffectEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/atoms/button";
import Footer from "@/components/molecules/footer";
import Notice from "@/components/molecules/notice";
import EmptyState from "@/components/organisms/empty-state";
import Backdrop from "@/components/templates/backdrop";
import TopBar from "@/components/templates/top-bar";

/** How long before the page tries again by itself. */
const RETRY_IN_SECONDS = 30;

/**
 * Riot was busy or down, or something else broke. Not the same as "no such player" (that's
 * not-found.tsx): this says it's on League's side, and tries again by itself.
 */
const ProfileError = ({ reset }: { reset: () => void }) => {
  const router = useRouter();
  const [seconds, setSeconds] = useState(RETRY_IN_SECONDS);
  const [toast, setToast] = useState(true);

  // The error came from the server render, so fetch the page again before re-rendering it.
  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setSeconds((left) => Math.max(0, left - 1));
    }, 1000);
    return () => {
      clearInterval(timer);
    };
  }, []);

  const retryNow = useEffectEvent(retry);
  useEffect(() => {
    if (seconds === 0) {
      retryNow();
    }
  }, [seconds]);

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
              It&apos;s not you: Riot&apos;s servers are busy or down, so we couldn&apos;t read this profile.{" "}
              {/* Not live: a countdown read out every second would drown everything else. */}
              <span>{seconds > 0 ? `We'll try again in ${seconds}s.` : "Trying again…"}</span>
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
