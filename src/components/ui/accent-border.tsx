import type { ReactNode } from "react";
import { brighten, darken } from "@/lib/color";

interface AccentBorderProps {
  children?: ReactNode;
  color?: string;
  borderRadius?: string;
  borderWidth?: string;
  className?: string;
  name?: string;
}

// * INFO
/**
 * Wraps children HTML in a div with a border
 *
 * @param children - html code between tags
 * @param color - Dominant Color fetched from background. Will give border color  
 * @param borderRadius - Radius of corners (9999px is full circle)
 * @param borderWidth - Widht of border
 * @param className - passes on css classnames or utility classes to wrapping div
 */
const AccentBorder = ({
  children,
  color = "#808080",
  borderRadius = "0px",
  borderWidth = "2px",
  className,
  name,
}: AccentBorderProps) => {
  const accent = brighten(color, 10);
  const font = darken(color, 20);
  const background = brighten(accent, 10);

  const style = {
    borderColor: accent,
    backgroundColor: background,
    color: font,
    borderRadius,
    borderWidth,
  };

  return (
    <div data-name={name} className={`${className ?? ""} items-center justify-center`} style={style}>
      {
        children
        // ^ html content
      }
    </div>
  );
};

export default AccentBorder;
