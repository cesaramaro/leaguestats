import type { KnipConfig } from "knip";

/** Finds unused files, exports and dependencies. Run with `npm run knip`. */
const config: KnipConfig = {
  // Run by Vercel's Ignored Build Step (set in the project settings), not imported anywhere.
  entry: ["scripts/vercel-ignore-build.mjs"],
};

export default config;
