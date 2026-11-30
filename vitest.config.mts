import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vitest/config";

/** In the app, SVGR turns `import Icon from "./x.svg"` into a component; mirror that with a stub. */
const svgComponents = (): Plugin => ({
  name: "svg-components",
  enforce: "pre",
  load(id) {
    if (id.endsWith(".svg")) {
      const name = /([^/]+)\.svg$/.exec(id)?.[1] ?? "icon";
      return `import { createElement } from "react";
export default function Svg(props) { return createElement("svg", { ...props, "data-icon": ${JSON.stringify(name)} }); }`;
    }
    return null;
  },
});

export default defineConfig({
  plugins: [react(), svgComponents()],
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    coverage: {
      provider: "v8",
      include: ["src/**/*.{ts,tsx}"],
      exclude: [
        "src/**/*.test.{ts,tsx}",
        "src/test/**",
        "src/**/*.d.ts",
        // Types only.
        "src/lib/riot/types.ts",
        // The root layout renders <html>, which jsdom can't mount, and these are async
        // Server Components, which Vitest can't render (Next's testing guide recommends
        // E2E for them; see e2e/). What they render is tested on its own.
        "src/app/layout.tsx",
        "src/app/[[]region]/layout.tsx",
        "src/app/[[]region]/[[]summoner]/page.tsx",
        "src/app/design/page.tsx",
      ],
      reporter: ["text", "html", "json-summary"],
      thresholds: { lines: 80, branches: 80, functions: 80, statements: 80 },
    },
  },
});
