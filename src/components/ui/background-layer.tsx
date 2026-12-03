import type { CSSProperties, ReactNode } from "react";

/** Shown until a page has its own art. */
const DEFAULT_BACKDROP = "/images/morgana.jpg";

interface BackgroundProps {
  children?: ReactNode;
  imageSrc?: string;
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
 * The gradient is the page tint, darker (`--champ-dark`, set by ProfileTint); gray without one (the default in globals.css).
 */
export const BackgroundSummoner = ({ children, imageSrc = DEFAULT_BACKDROP }: BackgroundProps) => {
  const darker = "var(--champ-dark)";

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
      // 90% and 40% opaque: the hex alphas e6 and 66 this used before the tint became a CSS variable.
      background: `linear-gradient(0deg, ${darker} 30%, color-mix(in srgb, ${darker} 90%, transparent) 60%, color-mix(in srgb, ${darker} 40%, transparent) 100%)`,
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
