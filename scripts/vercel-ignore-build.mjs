// Vercel's "Ignored Build Step": exit 0 skips the build, exit 1 builds.
//
// Production always builds. A preview builds only for the top of a stack of
// pull requests: if an open PR is based on this branch, the PR above it will get
// its own preview, so this one is skipped. That turns a push of an 8-PR stack
// into 1 preview build instead of 8 (the Hobby plan limits builds per day).
//
// A preview is also skipped when nothing since the branch's last deployment
// changes the site: only Markdown or .github/ files.
//
// Asking GitHub which PRs are based on a branch uses a read-only token in the
// GITHUB_PR_TOKEN environment variable. Without it, or if GitHub can't be
// reached, previews build as usual.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import process from "node:process";

const SKIP = 0;
const BUILD = 1;

/** Files that never change what's deployed. */
const NOT_THE_SITE = /(^\.github\/|\.md$)/;

/** The files changed since `since`, or null when git can't say (a shallow clone without that commit). */
const changedSince = (since) => {
  try {
    return execFileSync("git", ["diff", "--name-only", since, "HEAD"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    })
      .split("\n")
      .filter(Boolean);
  } catch {
    return null;
  }
};

const decide = async () => {
  const env = process.env;
  const branch = env.VERCEL_GIT_COMMIT_REF ?? "";
  if (!existsSync("src/app")) {
    return [SKIP, "no app in this commit"];
  }
  if (env.VERCEL_ENV === "production") {
    return [BUILD, "production"];
  }
  const previous = env.VERCEL_GIT_PREVIOUS_SHA;
  const changed = previous ? changedSince(previous) : null;
  if (changed && changed.length > 0 && changed.every((file) => NOT_THE_SITE.test(file))) {
    return [SKIP, "only docs changed since the last deployment"];
  }
  const token = env.GITHUB_PR_TOKEN;
  if (!token) {
    return [BUILD, "no GITHUB_PR_TOKEN, so it can't tell whether this is the top of a stack"];
  }
  const url = new URL(
    `https://api.github.com/repos/${env.VERCEL_GIT_REPO_OWNER ?? ""}/${env.VERCEL_GIT_REPO_SLUG ?? ""}/pulls`,
  );
  url.search = new URLSearchParams({ state: "open", base: branch, per_page: "1" }).toString();
  try {
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      return [BUILD, `GitHub answered ${res.status}`];
    }
    const above = await res.json();
    return Array.isArray(above) && above.length > 0
      ? [SKIP, `#${above[0].number} is stacked on ${branch}; it gets the preview`]
      : [BUILD, "top of its stack"];
  } catch (error) {
    return [BUILD, `couldn't reach GitHub (${String(error)})`];
  }
};

const [code, reason] = await decide();
process.stderr.write(`${code === SKIP ? "Skipping" : "Building"}: ${reason}\n`);
process.exit(code);
