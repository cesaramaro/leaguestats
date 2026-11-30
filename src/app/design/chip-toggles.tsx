"use client";

import { useState } from "react";
import Chip from "@/components/atoms/chip";

const QUEUES = ["Solo/Duo", "Flex", "ARAM"];

/** Chips as toggles, which need state, so this part of the preview runs in the browser. */
const ChipToggles = () => {
  const [on, setOn] = useState<string[]>(["Solo/Duo"]);
  return (
    <div className="flex flex-wrap gap-2">
      {QUEUES.map((queue) => (
        <Chip
          key={queue}
          selected={on.includes(queue)}
          onClick={() => {
            setOn((was) => (was.includes(queue) ? was.filter((q) => q !== queue) : [...was, queue]));
          }}
        >
          {queue}
        </Chip>
      ))}
    </div>
  );
};

export default ChipToggles;
