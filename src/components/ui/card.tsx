// * INFO
/**
 * Wraps children HTML in a card of a given color with 80% transparency
 * Cards are black by default
 *
 * @param children - html code between tags
 * @param color - Dominant Color fetched from background. Will give card color  
 * @param className - passes on css classnames or utility classes to wrapping div
 */
import type { ReactNode } from "react";

type Outcome = "victory" | "defeat" | "remake";

interface CardProps {
  children?: ReactNode;
  color?: string;
  className?: string;
  outcome?: Outcome;
}

const Card = ({ children, color = "#000000", className, outcome }: CardProps) => {
  // <div className="rounded-2xl" style={{ background: `${color}CC` }}>
  //             <div className={`${className ?? ""} text-white rounded-2xl p-6`} style={{ background: 'linear-gradient(90deg, #4dea73CC 0%, #ffffff00 25%)' }}></div>

  if (!outcome) {
    return (
      <div className={`${className ?? ""} text-white rounded-2xl p-6`} style={{ background: `${color}CC` }}>
        {
          children
          // ^ html content
        }
      </div>
    );
  } else if (outcome === "victory") {
    return (
      <div className="rounded-2xl" style={{ background: `${color}CC` }}>
        <div
          className={`${className ?? ""} text-white rounded-2xl p-6`}
          style={{ background: "linear-gradient(90deg, #4dea7366 0%, #ffffff00 25%)" }}
        >
          {
            children
            // ^ html content
          }
        </div>
      </div>
    );
  } else if (outcome === "defeat") {
    return (
      <div className="rounded-2xl" style={{ background: `${color}CC` }}>
        <div
          className={`${className ?? ""} text-white rounded-2xl p-6`}
          style={{ background: "linear-gradient(90deg, #ea4c4c66 0%, #ffffff00 25%)" }}
        >
          {
            children
            // ^ html content
          }
        </div>
      </div>
    );
  } else {
    return (
      <div className="rounded-2xl" style={{ background: `${color}CC` }}>
        <div
          className={`${className ?? ""} text-white rounded-2xl p-6`}
          style={{ background: "linear-gradient(90deg, #89867f66 0%, #ffffff00 25%)" }}
        >
          {
            children
            // ^ html content
          }
        </div>
      </div>
    );
  }
};

export default Card;
