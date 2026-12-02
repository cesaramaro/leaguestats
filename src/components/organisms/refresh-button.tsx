"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import Button from "@/components/atoms/button";

interface RefreshButtonProps {
  className?: string;
}

/**
 * Reads the profile again: the page re-renders on the server with the newest data there is. While
 * it works it says "Refreshing…" and can't be pressed again.
 */
const RefreshButton = ({ className }: RefreshButtonProps) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="champ"
      size="sm"
      icon="clock"
      loading={pending}
      onClick={() => {
        startTransition(() => {
          router.refresh();
        });
      }}
      className={className}
    >
      {pending ? "Refreshing…" : "Refresh"}
    </Button>
  );
};

export default RefreshButton;
