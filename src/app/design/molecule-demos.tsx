"use client";

import { useState } from "react";
import HistoryFilters from "@/components/molecules/history-filters";
import Notice from "@/components/molecules/notice";

/** HistoryFilters with live state, as a page would wire it to the URL. */
export const FiltersDemo = () => {
  const [champs, setChamps] = useState(["ahri"]);
  const [results, setResults] = useState<string[]>([]);
  return (
    <HistoryFilters
      summary="Games 1–20 of 105"
      filters={[
        {
          id: "champ",
          label: "Champion",
          searchable: true,
          value: champs,
          onChange: setChamps,
          options: [
            { value: "ahri", label: "Ahri", count: 41 },
            { value: "syndra", label: "Syndra", count: 12 },
            { value: "orianna", label: "Orianna", count: 9 },
          ],
        },
        {
          id: "result",
          label: "Result",
          value: results,
          onChange: setResults,
          options: [
            { value: "win", label: "Victory" },
            { value: "loss", label: "Defeat" },
          ],
        },
      ]}
      onClear={() => {
        setChamps([]);
        setResults([]);
      }}
    />
  );
};

/** A dismissible toast with a retry. */
export const ToastDemo = () => {
  const [shown, setShown] = useState(true);
  return shown ? (
    <Notice
      tone="error"
      floating
      title="Couldn't refresh"
      action="Retry"
      onAction={() => undefined}
      onClose={() => {
        setShown(false);
      }}
    >
      League&apos;s servers didn&apos;t answer. Your games are still here.
    </Notice>
  ) : null;
};
