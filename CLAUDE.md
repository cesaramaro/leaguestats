# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

nerf this. is a League of Legends stats site: Next 16 (App Router, Turbopack), React 19, Tailwind CSS 4 and strict TypeScript, deployed on Vercel. This version of Next has breaking changes from older ones: read the guide in `node_modules/next/dist/docs/` before using a Next API (see `AGENTS.md`).

## Commands

Node 26 (`.nvmrc`): run `nvm use` before any npm command, so the lockfile is written by the expected npm. Copy `.env.example` to `.env.local` and set `RIOT_API_KEY` (development keys expire every 24 hours).

- `npm run dev`: the dev server.
- `npm run lint`: ESLint with `--max-warnings=0`. It runs `next typegen` first, for the route types (`PageProps<"/…">`, `LayoutProps<"/…">`).
- `npm run typecheck`: `next typegen`, then TypeScript 7's `tsc` (the `typescript7` package).
- `npm run format:check` / `npm run format`: Prettier, at print width 120.
- `npm run knip`: unused files, exports and dependencies.
- `npm test`: Vitest in watch mode. For one file or test, run `npx vitest run src/lib/tint.test.ts -t "contrast"`.
- `npm run test:coverage`: Vitest with v8 coverage. CI fails below 80% lines, branches, functions or statements.
- `npm run test:e2e`: Playwright against a production build, so run `npm run build` first. For one test, run `npx playwright test -g "about renders" --project=desktop`.

CI (`.github/workflows/ci.yml`) runs all of these, plus `npm audit`, a secret scan, Trivy, and actionlint/zizmor on the workflows.

## Architecture

**Data flow.** Everything that talks to Riot or Data Dragon runs on the server (`import "server-only"`):

- `src/lib/riot/client.ts`: `getProfile()` fetches the account, summoner, ranks, mastery and the last games.
  - A 404 means the player doesn't exist.
  - After the account is found, failures are partial: missing ranks or mastery come back as `null`, and failed games are counted in `missingMatches`. The page shows what loaded and says what didn't.
  - A 429 is retried once after `Retry-After`.
- `src/lib/riot/regions.ts`: each URL region maps to a platform host, a match cluster and an account cluster (account-v1 has no SEA host).
- `src/lib/riot/match-summary.ts`: reduces match-v5 to the fields the cards draw, so the client never receives the full payload.

**The profile route** is `src/app/[region]/[summoner]/page.tsx`.

- It streams the profile behind `Loading` skeletons. Without JavaScript the streamed HTML can't replace them, so `Loading` reloads with `?nojs`, which renders the profile in one piece.
- `not-found.tsx` covers unknown players, and `error.tsx` covers Riot being busy or down, with automatic retries.

**Champion tint.** The page is tinted by the player's main champion.

- `src/lib/ddragon/tint.ts` downloads that champion's splash, shrinks it with `sharp` and samples it (`averageColor` / `champTint` in `src/lib/tint.ts`). The result is cached per champion with `unstable_cache`.
- `tintStyle()` sets `--champ` and `--champ-accent` on an element, which re-tints everything inside it.
- Art is decoration: if Data Dragon fails, the page falls back to the pinned patch (`FALLBACK_VERSION`) and the default tint from the tokens.

**Search.** It's a form posting to a server action (`src/lib/search-action.ts`), so it works without JavaScript. The validation is a plain function, `resolveSearch` in `src/lib/search.ts`.

**Components** are grouped by purpose in `src/components/`:

- `ui/`: generic building blocks with no app knowledge (Button, Chip, GlassCard, Tabs, Notice, EmptyState…).
- `layout/`: the page frame (Backdrop, TopBar, ProfileLayout, Footer).
- `search/`, `profile/`, `match-history/` and `home/`: the pieces of one feature each.
- Each folder keeps its tests in one or two `*.test.tsx` files next to the components.
- `/design` is a preview of the whole system. It only exists with `DESIGN_PREVIEW=1`, which the end-to-end tests set.

**Design system.** `src/app/globals.css` is the only place colors and other design values are defined.

- **Primitives** (`--violet-300`…) are plain custom properties.
- **Semantic tokens** (`--champ`, `--ink`, `--glass`…) alias primitives. Only the semantic tokens become Tailwind utilities, and `src/app/theme.test.ts` enforces that.
- **Theme scales:** the type scale (`text-label`, `text-display-lg`…), tracking/leading tokens and `max-w-page` live in `@theme`.
- **Custom utilities:** `chamfer`, `cut-*`, `glass`, `champ-ground`, `eyebrow`, `page-column`, `popover` and `skeleton`. `glass` and `champ-ground` mix in the champion's color by `--champ-wash`.
- `cx` only joins class names. When a `className` sets the same property as a component's own class (`gap-4` on a card that sets `gap-5`), Tailwind's stylesheet order decides which wins, not the order in the list. So components leave such choices to the caller (GlassCard has no gap) or take a prop, and never fight it with `!`.
- Never hardcode a token's value elsewhere: the TypeScript tint code, for example, has no hex fallback for the default violet.

**End-to-end mock.** `e2e/mock-riot.mjs` stands in for Riot and Data Dragon. The server reaches it through `RIOT_API_ORIGIN` and `DDRAGON_ORIGIN`, which `src/lib/test-origin.ts` only accepts on loopback, so the key can't leak elsewhere.

- Players: `Midnights TS#7777` is the full profile, `nobody#NA1` doesn't exist, `Busy#7777` gets a 503, and any `Slow…#7777` is answered four seconds late.
- Splash art comes from `e2e/fixtures/`, Data Dragon's real `_0` splashes, so the tints match the art on screen.
- Next caches `fetch` responses in `.next/cache`. When mock data changes, run `rm -rf .next` before building, or the build serves stale data.

**Demo profiles.** With `DEMO_PROFILES=1`, `getProfile()` answers four made-up players (`Midnights TS#DEMO`, `Foxfire#DEMO`, `Beemo Enjoyer#DEMO` and `Hand of Noxus#DEMO`) from `src/lib/riot/demo.ts` without calling Riot, and the home page offers them as "Try" chips. A demo player can name their main's splash skin (Midnights TS shows Immortal Journey Soraka); real profiles show the default, since Riot doesn't say which skin a player uses. Splash art, icons and champion data still come from Data Dragon.

**Deploys.** Vercel's Ignored Build Step runs `scripts/vercel-ignore-build.mjs`. It skips a preview when an open PR is based on the branch, so only the top of a PR stack builds, and when only Markdown or `.github/` files changed since the branch's last deployment. It needs `GITHUB_PR_TOKEN`; without it, every preview builds.

## Conventions

ESLint enforces most of these; fix the code rather than disabling a rule (no `eslint-disable` comments).

- **Files and components:** kebab-case file names and arrow-function components.
- **Props:** declare a named `interface XxxProps` above the component instead of an inline `({ a }: { a: T })` type. Next special files use the generated `PageProps`/`LayoutProps` helpers where they exist.
- **Effects:** prefer derived state over `useEffect`. Compute during render, adjust state during render, or remount with a `key` (the search field refocuses after an error through `key` and `autoFocus`). Keep effects for real subscriptions, such as a document listener.
- **Tailwind** (`eslint-plugin-better-tailwindcss`):
  - Sizes use the spacing scale on a 4px grid: `w-175`, never `w-[700px]`. Only the 0.5–3.5 half steps are allowed.
  - Type, tracking, leading and weights come from tokens.
  - Rings use `ring-*`/`inset-ring-*`.
  - Bracket values are only for one-off compositions such as grid templates and gradients.
  - Class strings kept in constants are named `*_CLASSES` so the linter checks them.
  - When a value repeats, add a token or `@utility` to `globals.css`.
- **Pull requests with UI changes** include screenshots, taken from a production build against the end-to-end mock.
