// Writes the coverage totals as a Markdown table, for the CI job summary.
import { readFileSync } from "node:fs";
import process from "node:process";

const { total } = JSON.parse(readFileSync("coverage/coverage-summary.json", "utf8"));
const row = (k) => `| ${k} | ${total[k].pct}% | ${total[k].covered}/${total[k].total} |`;
process.stdout.write(
  [
    "### Coverage",
    "",
    "| | % | covered |",
    "|---|---|---|",
    ...["lines", "branches", "functions", "statements"].map(row),
  ].join("\n"),
);
