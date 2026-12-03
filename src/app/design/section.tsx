import type { ReactNode } from "react";

interface SectionProps {
  title: string;
  id: string;
  children: ReactNode;
}

/** One titled block of the design preview. */
const Section = ({ title, id, children }: SectionProps) => (
  <section aria-labelledby={id} className="flex flex-col gap-5">
    <h2 id={id} className="font-sans text-overline uppercase text-ink-faint">
      {title}
    </h2>
    {children}
  </section>
);

interface SpecimenProps {
  /** The class or variant on show, printed under it. */
  name: string;
  children?: ReactNode;
  className?: string;
}

/** One example in a section, with its name under it. */
export const Specimen = ({ name, children, className }: SpecimenProps) => (
  <div className={className ? `flex flex-col gap-2 ${className}` : "flex flex-col gap-2"}>
    {children}
    <span className="font-mono text-data-sm text-ink-faint">{name}</span>
  </div>
);

export default Section;
