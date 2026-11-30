import Avatar from "@/components/atoms/avatar";
import Button from "@/components/atoms/button";
import Chip from "@/components/atoms/chip";
import GlassCard from "@/components/atoms/glass-card";
import Icon, { type IconName } from "@/components/atoms/icon";
import Meter from "@/components/atoms/meter";
import RelativeTime from "@/components/atoms/relative-time";
import Skeleton from "@/components/atoms/skeleton";
import Spinner from "@/components/atoms/spinner";
import Tooltip from "@/components/atoms/tooltip";
import ChipToggles from "./chip-toggles";
import Section from "./section";

const ICONS: IconName[] = ["search", "home", "info", "github", "clock", "minion", "gold", "damage", "kp", "logo"];

/** A fixed moment for the server render; in the browser the label then follows the real clock. */
const NOW = Date.UTC(2026, 10, 30, 12, 0, 0);

const Caption = ({ children }: { children: string }) => (
  <span className="font-mono text-data-sm text-ink-faint">{children}</span>
);

/** Every atom, in its variants, on the page's backdrop. */
const AtomsSection = () => (
  <>
    <Section title="Icon and Spinner" id="icon">
      <div className="flex flex-wrap items-center gap-5 text-ink-muted">
        {ICONS.map((name) => (
          <span key={name} className="flex flex-col items-center gap-1.5">
            <Icon name={name} size={20} label={name} />
            <Caption>{name}</Caption>
          </span>
        ))}
        <span className="flex flex-col items-center gap-1.5 text-champ">
          <Spinner size={18} label="Loading" />
          <Caption>spinner</Caption>
        </span>
      </div>
    </Section>

    <Section title="Button" id="button">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="champ" icon="search">
          Refresh
        </Button>
        <Button>Show 20 more</Button>
        <Button variant="ghost">Cancel</Button>
        <Button loading>Refreshing…</Button>
        <Button inert title="You can refresh again in 1:42">
          Up to date · 1:42
        </Button>
        <Button size="sm" kbd="/">
          Search
        </Button>
        <Button size="sm" variant="ghost" href="/about">
          About
        </Button>
      </div>
    </Section>

    <Section title="Chip" id="chip">
      <div className="flex flex-wrap items-center gap-2">
        <Chip>EUW</Chip>
        <Chip tone="win">Victory</Chip>
        <Chip tone="loss">Defeat</Chip>
        <Chip tone="remake">Remake</Chip>
        <Chip tone="champ" icon="clock">
          Ahri main
        </Chip>
      </div>
      <ChipToggles />
    </Section>

    <Section title="Avatar" id="avatar">
      <div className="flex flex-wrap items-end gap-6">
        <Avatar name="Ahri" src="/images/ahri.jpg" size={104} level={412} position="60% 20%" zoom={1.6} />
        <Avatar name="Ahri" src="/images/ahri.jpg" size={56} level={18} position="60% 20%" zoom={1.6} />
        <Avatar name="Vex" src="/images/vex.jpg" size={32} frame={false} tint="#6be0ff" />
        <Avatar name="Midnights TS" size={56} />
      </div>
    </Section>

    <Section title="GlassCard and Meter" id="card">
      <div className="grid gap-5 md:grid-cols-3">
        <GlassCard className="flex-col gap-3">
          <span className="font-sans text-overline text-ink-faint uppercase">Win rate</span>
          <span className="font-display text-numeral font-condensed">55%</span>
          <Meter value={55} label="Win rate" />
          <span className="font-mono text-data text-ink-muted">58W 47L</span>
        </GlassCard>
        <GlassCard interactive className="flex-col gap-3">
          <a
            href="#card"
            className="font-sans text-label text-ink after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-champ"
          >
            Interactive: the whole card is this link
          </a>
          <Meter value={79} tone="champ" label="LP to Platinum I" />
          <span className="font-mono text-data text-ink-muted">79 LP to Plat I</span>
        </GlassCard>
        <GlassCard tint="#ff9a6b" className="flex-col gap-3">
          <span className="font-sans text-label">Tinted card</span>
          <Meter value={62} label="Win rate" />
          <Button variant="champ" size="sm">
            Primary in this tint
          </Button>
        </GlassCard>
      </div>
    </Section>

    <Section title="Tooltip and time" id="tooltip">
      <div className="flex flex-wrap items-center gap-8 font-sans text-label text-ink-muted">
        <Tooltip label="Kill participation: the share of your team's kills you took part in.">KP</Tooltip>
        <Tooltip label="Creep score: minions and monsters killed." side="top">
          CS
        </Tooltip>
        <span>
          Ended <RelativeTime time={NOW - 2 * 24 * 3_600_000} now={NOW} />
        </span>
      </div>
    </Section>

    <Section title="Skeleton" id="skeleton">
      <Skeleton variant="bar" label="Loading the last 20 games" />
      <Skeleton variant="hero" />
      <div className="grid gap-5 md:grid-cols-[320px_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <Skeleton variant="card" media />
          <Skeleton variant="card" rows lines={4} />
        </div>
        <div className="flex min-w-0 flex-col gap-3">
          <Skeleton variant="chart" />
          <Skeleton variant="match" />
          <Skeleton variant="line" width="40%" />
        </div>
      </div>
    </Section>
  </>
);

export default AtomsSection;
