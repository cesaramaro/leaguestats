import { cx } from "@/lib/cx";
import { winRate } from "@/lib/format";

type Result = "W" | "L" | "R";

/** Results read by shape first: filled won, hollow lost, hatched remake, plus the letter. */
const SQUARE_CLASSES: Record<Result, string> = {
  W: "bg-champ text-champ-ink",
  L: "bg-transparent text-ink-muted inset-ring-2 inset-ring-ink-faint",
  R: "hatch text-ink-faint",
};

const WORD: Record<Result, string> = { W: "Win", L: "Loss", R: "Remake" };

interface FormGuideProps {
  /** Newest first. */
  results: Result[];
  /** Defaults to "Last n". */
  label?: string;
}

/** Recent form: a strip of squares with the W/L count, win rate and any streak of three or more. */
const FormGuide = ({ results, label }: FormGuideProps) => {
  const wins = results.filter((r) => r === "W").length;
  const losses = results.filter((r) => r === "L").length;
  const first = results[0];
  const streak = first ? results.findIndex((r) => r !== first) : 0;
  const run = streak === -1 ? results.length : streak;
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="font-sans text-overline text-ink-faint uppercase">{label ?? `Last ${results.length}`}</span>
        <span className="font-mono text-data text-ink-muted">
          <b className="font-semibold text-champ">{wins}W</b> <b className="font-semibold text-ink-faint">{losses}L</b>{" "}
          · {winRate(wins, losses)}%
        </span>
      </div>
      <ol aria-label="Results, newest first" className="m-0 grid list-none grid-cols-10 gap-1 p-0">
        {results.map((r, n) => (
          <li
            // Results have no identity of their own; their order is the data.
            key={n}
            className={cx(
              "chamfer cut-xs grid aspect-square place-items-center font-mono text-data-sm leading-none font-semibold",
              SQUARE_CLASSES[r],
            )}
          >
            <span aria-hidden>{r}</span>
            <span className="sr-only">{WORD[r]}</span>
          </li>
        ))}
      </ol>
      {first && first !== "R" && run >= 3 ? (
        <p className="m-0 font-mono text-data-sm text-ink-faint">
          {run}-game {first === "W" ? "win" : "loss"} streak
        </p>
      ) : null}
    </div>
  );
};

export default FormGuide;
