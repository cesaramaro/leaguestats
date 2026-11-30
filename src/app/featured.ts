import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { tintFromImage } from "@/lib/ddragon/tint";

/** A splash the home page can feature. */
export interface Featured {
  name: string;
  skin?: string;
  src: string;
  /** Where the art is anchored on the page and in its thumbnail. */
  position: string;
  /** The page's tint while it's featured, sampled from the art. */
  tint?: string;
}

/** The splashes shipped in public/images. */
const SPLASHES: Omit<Featured, "tint">[] = [
  { name: "Teemo", skin: "Beemo", src: "/images/beemo.jpg", position: "60% 30%" },
  { name: "Ahri", src: "/images/ahri.jpg", position: "65% 20%" },
  { name: "Morgana", src: "/images/morgana.jpg", position: "70% 25%" },
  { name: "Vex", src: "/images/vex.jpg", position: "60% 30%" },
];

/**
 * The featured splashes, each with the tint sampled from its own art, as profiles are. The home page
 * is static, so this runs once at build time. Art that can't be read keeps the default violet.
 */
export function getFeatured(): Promise<Featured[]> {
  return Promise.all(
    SPLASHES.map(async (splash) => {
      const tint = await readFile(join(process.cwd(), "public", splash.src))
        .then(tintFromImage)
        .catch((error: unknown) => {
          // The page still builds (with the default violet), so say why the tint is missing.
          console.warn(`Couldn't sample the tint of ${splash.src}:`, error);
          return null;
        });
      return tint ? { ...splash, tint: tint.champ } : splash;
    }),
  );
}
