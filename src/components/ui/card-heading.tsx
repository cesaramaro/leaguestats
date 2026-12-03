interface CardHeadingProps {
  title: string;
  /** What the card covers ("last 10 games"), at the right. */
  caption: string;
}

/** A side card's heading: the eyebrow title and a mono caption. */
const CardHeading = ({ title, caption }: CardHeadingProps) => (
  <div className="flex items-baseline justify-between">
    <h2 className="m-0 eyebrow">{title}</h2>
    <span className="font-mono text-data-sm text-ink-faint">{caption}</span>
  </div>
);

export default CardHeading;
