import type { ReactNode } from "react";

/** One titled block of the design preview. */
const Section = ({ title, id, children }: { title: string; id: string; children: ReactNode }) => (
  <section aria-labelledby={id} className="flex flex-col gap-5">
    <h2 id={id} className="font-sans text-overline uppercase text-ink-faint">
      {title}
    </h2>
    {children}
  </section>
);

export default Section;
