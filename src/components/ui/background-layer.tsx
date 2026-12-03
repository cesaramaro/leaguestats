import type { CSSProperties, ReactNode } from "react";
import { darken } from "@/lib/color";

/** Shown until a page has its own art. */
const DEFAULT_BACKDROP = "/images/morgana.jpg";

interface BackgroundProps {
  children?: ReactNode;
  imageSrc?: string;
  color?: string;
}

//! i could make this one function and give it default values which will be homepage values

// * INFO
/**
 * Specific function for use in Home Page.
 * Wraps given HTML between two background layers for background and dim color
 *
 * @param children - html code between tags
 * @param imageSrc - string with image src as follows '/images/{image}'  
 */
export const BackgroundHome = ({ children, imageSrc = DEFAULT_BACKDROP }: BackgroundProps) => {
  // * creates styles for background and for dim layer
  const style = {
    bgImage: {
      backgroundImage: "url(" + imageSrc + ")",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "fixed",
      backgroundSize: "cover",
      backgroundPosition: "center",
    },
    dim: {
      background: "#00000066",
    },
  } satisfies Record<string, CSSProperties>;

  return (
    <div id="home-bg" className="min-h-screen w-full" style={style.bgImage}>
      <div id="home-bg-dim" className="min-h-screen w-full" style={style.dim}>
        {
          children
          // ^ page html wrapped around background layer
        }
      </div>
    </div>
  );
};

// * INFO
/**
 * Specific function for use in Summoner Page.
 * Wraps given HTML between two background layers for background and dim color
 *
 * @param children - html code between tags
 * @param imageSrc - string with image src as follows '/images/{image}'  
 * @param color - Dominant color fetched from background image for gradient layer
 */
export const BackgroundSummoner = ({ children, imageSrc = DEFAULT_BACKDROP, color = "#808080" }: BackgroundProps) => {
  // * gets darker color from helper function
  const darker = darken(color, 10);

  // * creates styles for background and for gradient layer
  const style = {
    bgImage: {
      backgroundImage: "url(" + imageSrc + ")",
      backgroundRepeat: "no-repeat",
      backgroundAttachment: "fixed",
      backgroundSize: "cover",
      backgroundPosition: "center",
    },
    gradient: {
      background: "linear-gradient(0deg, " + darker + " 30%," + darker + "e6 60%," + darker + "66 100%)",
      overflowX: "hidden",
      // background: 'linear-gradient(0deg, ' + darker + 'FF, ' + darker + 'CC, ' + darker + '99, ' + darker + '66, ' + darker + '33, ' + darker + '00)',
      // ^ theres 3 sections to the gradient so its not so sharp hex colors have added alpha channels
    },
  } satisfies Record<string, CSSProperties>;

  return (
    <div id="summoner-bg" className="h-1/2 w-full" style={style.bgImage}>
      <div id="summoner-bg-gradient" className="min-h-screen w-full" style={style.gradient}>
        {
          children
          // ^ page html wrapped around background layer
        }
      </div>
    </div>
  );
};
