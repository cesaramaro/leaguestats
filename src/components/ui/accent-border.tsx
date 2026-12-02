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
 * page tint's accent colors (set by ProfileTint); elsewhere, the gray defaults in globals.css.
 *
 * @param borderRadius - radius of the corners (9999px is a full circle)
 * @param className - classes for the wrapping div
 */
const AccentBorder = ({ children, borderRadius = "0px", borderWidth = "2px", className, name }: AccentBorderProps) => {
  const style = {
    borderColor: "var(--champ-accent)",
    backgroundColor: "var(--champ-accent-bg)",
    color: "var(--champ-text)",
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
