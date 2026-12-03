"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/button";
import PageShell from "@/components/layout/page-shell";

interface ProfileErrorProps {
  reset: () => void;
}

/** Riot was busy or down, or something else broke. Not the same as "no such player". */
const ProfileError = ({ reset }: ProfileErrorProps) => {
  const router = useRouter();
  // The error came from the server render, so fetch the page again before re-rendering it.
  const retry = () => {
    startTransition(() => {
      router.refresh();
      reset();
    });
  };
  return (
    <PageShell src="/images/vex.jpg" muted className="flex-col justify-center gap-4 py-12">
      <h1 className="m-0 font-display text-title font-expanded">We couldn&apos;t load this profile right now.</h1>
      <p className="m-0 max-w-[60ch] text-body text-ink-muted">
        Riot&apos;s servers may be busy. Wait a moment and try again.
      </p>
      <div>
        <Button variant="champ" onClick={retry}>
          Try again
        </Button>
      </div>
    </PageShell>
  );
};

export default ProfileError;
