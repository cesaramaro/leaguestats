/** Joins class names, skipping the falsy ones: `cx("a", on && "b", undefined)`. */
export const cx = (...classes: (string | false | null | undefined)[]): string => classes.filter(Boolean).join(" ");
