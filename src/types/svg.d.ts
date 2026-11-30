// SVG files imported from JS/TS are React components (SVGR, see next.config.ts).
declare module "*.svg" {
  import type { FC, SVGProps } from "react";
  const SvgComponent: FC<SVGProps<SVGSVGElement>>;
  export default SvgComponent;
}
