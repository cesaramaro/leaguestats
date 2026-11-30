import type { ReactNode } from "react";

interface AccentBorderProps {
  children?: ReactNode;
  borderRadius?: string;
  borderWidth?: string;
  className?: string;
  name?: string;
}

/**
 * Wraps children in a bordered box (champion and profile icons, levels). On a profile it takes the
 * page tint's accent colors (set by ProfileTint); elsewhere, gray.
 *
 * @param borderRadius - radius of the corners (9999px is a full circle)
 * @param className - classes for the wrapping div
 */
const AccentBorder = ({ children, borderRadius = "0px", borderWidth = "2px", className, name }: AccentBorderProps) => {
  // Fallbacks are the accent colors of #808080.
  const style = {
    borderColor: "var(--champ-accent, #999999)",
    backgroundColor: "var(--champ-accent-bg, #b2b2b2)",
    color: "var(--champ-text, #4d4d4d)",
    borderRadius,
    borderWidth,
  };

  return (
    <div data-name={name} className={`${className ?? ""} items-center justify-center`} style={style}>
      {children}
    </div>
  );
};

export default AccentBorder;
