"use client";

import { startTransition } from "react";
import { useRouter } from "next/navigation";
import { BackgroundSummoner } from "@/components/ui/background-layer";
import NavBarWSearch from "@/components/ui/nav-bar-with-search";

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
    <BackgroundSummoner imageSrc="/images/vex.jpg">
      <div className="flex flex-col w-full max-w-1072 min-h-screen m-auto px-4 xl:px-0">
        <NavBarWSearch />
        <div className="flex flex-col h-full place-content-center gap-6 px-6 font-bold text-gray-300">
          <p className="text-2xl sm:text-4xl">We couldn&apos;t load this profile right now.</p>
          <p className="text-xl sm:text-2xl">Riot&apos;s servers may be busy. Wait a moment and try again.</p>
          <button
            type="button"
            onClick={retry}
            className="self-start rounded-2xl bg-black/80 px-6 py-3 text-xl text-white hover:bg-black"
          >
            Try again
          </button>
        </div>
      </div>
    </BackgroundSummoner>
  );
};

export default ProfileError;
