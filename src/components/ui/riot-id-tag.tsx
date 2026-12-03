import { cx } from "@/lib/cx";

interface RiotIdTagProps {
  tag: string;
  className?: string;
}

/** The `#tag` after a Riot ID's name, quieter than the name. */
const RiotIdTag = ({ tag, className }: RiotIdTagProps) => (
  <span className={cx("font-mono text-data-sm font-medium tracking-normal text-ink-faint", className)}>#{tag}</span>
);

export default RiotIdTag;
