import { kdaRatio } from "@/lib/format";

interface KDAProps {
  kills: number;
  deaths: number;
  assists: number;
}

const Slash = () => <i className="mx-[.18em] font-medium text-ink-faint not-italic">/</i>;

/** K / D / A in Archivo Condensed (deaths in ink-muted, never red), then the ratio in mono. */
const KDA = ({ kills, deaths, assists }: KDAProps) => (
  <div className="flex items-baseline gap-3">
    <span className="font-display text-stat-lg font-extrabold tracking-[-.01em] whitespace-nowrap font-condensed">
      <span className="sr-only">
        {kills} kills, {deaths} deaths, {assists} assists
      </span>
      <span aria-hidden>
        {kills}
        <Slash />
        <b className="font-extrabold text-ink-muted">{deaths}</b>
        <Slash />
        {assists}
      </span>
    </span>
    <span className="font-mono text-data whitespace-nowrap text-ink-muted">
      {kdaRatio(kills, deaths, assists)}
      {deaths === 0 ? "" : " KDA"}
    </span>
  </div>
);

export default KDA;
