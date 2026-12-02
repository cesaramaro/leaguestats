import Section from "./section";

const CUT_CLASSES = ["cut-xs", "cut-sm", "cut-md", "cut-lg"] as const;

interface LabelProps {
  children: string;
}

const Label = ({ children }: LabelProps) => <span className="font-mono text-data-sm text-ink-faint">{children}</span>;

/** The signature utilities, each on its own, over a strip of champ so the glass has something to blur. */
const UtilitiesSection = () => (
  <>
    <Section title="Chamfer" id="chamfer">
      <div className="flex flex-wrap items-end gap-5">
        {CUT_CLASSES.map((cut) => (
          <div key={cut} className="flex flex-col gap-2">
            <span className={`chamfer ${cut} block size-20 bg-champ`} />
            <Label>{cut}</Label>
          </div>
        ))}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            data-testid="chamfer-focus"
            className="chamfer cut-md h-10 bg-fill-hover px-5 text-label text-ink"
          >
            Tab to me
          </button>
          <Label>focus: inset champ ring</Label>
        </div>
      </div>
    </Section>

    <Section title="Glass and lit edge" id="glass">
      <div className="relative grid gap-5 overflow-hidden rounded-lg p-5 sm:grid-cols-3">
        <div aria-hidden className="absolute inset-y-0 left-1/4 w-1/2 -skew-x-12 bg-champ" />
        <div className="glass lit-edge relative rounded-lg p-5">
          <Label>glass lit-edge</Label>
        </div>
        <div className="glass-plain lit-edge relative rounded-lg p-5">
          <Label>glass-plain lit-edge</Label>
        </div>
        <div className="glass lit-edge lit-edge-hover relative rounded-lg p-5 transition-shadow hover:shadow-card-hover">
          <Label>lit-edge-hover (hover me)</Label>
        </div>
      </div>
    </Section>

    <Section title="Outcomes and type on art" id="outcomes">
      <div className="flex flex-wrap items-center gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-display text-result text-champ">W</span>
          <Label>won: filled</Label>
        </div>
        <div className="flex flex-col gap-2">
          <span className="font-display text-result text-hollow">L</span>
          <Label>text-hollow</Label>
        </div>
        <div className="flex flex-col gap-2">
          <span className="hatch chamfer cut-xs grid size-10 place-items-center font-mono text-data text-ink-faint">
            R
          </span>
          <Label>hatch</Label>
        </div>
        <div className="flex flex-col gap-2 rounded-lg bg-ink-muted p-4">
          <span className="font-display font-expanded text-title text-ink text-shadow-art">Ahri</span>
          <Label>text-shadow-art</Label>
        </div>
      </div>
    </Section>

    <Section title="Masks, scrolling and strokes" id="masks">
      <div className="grid gap-5 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <span className="mask-slice block h-16 bg-champ" />
          <Label>mask-slice</Label>
        </div>
        <div className="flex min-w-0 flex-col gap-2">
          <div className="mask-fade-r scrollbar-none flex gap-2 overflow-x-auto">
            {["Summary", "History", "Pool", "Live", "Recaps", "Settings"].map((tab) => (
              <span key={tab} className="chamfer cut-sm shrink-0 bg-fill px-3 py-2 text-label">
                {tab}
              </span>
            ))}
          </div>
          <Label>mask-fade-r scrollbar-none</Label>
        </div>
        <div className="flex flex-col gap-2">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="h-16 w-full text-champ" aria-hidden>
            <polyline
              points="0,16 20,12 40,14 60,6 80,8 100,2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="vector-ns"
            />
          </svg>
          <Label>vector-ns</Label>
        </div>
      </div>
    </Section>

    <Section title="Motion" id="motion">
      <div className="flex flex-wrap items-center gap-8">
        <div className="flex w-48 flex-col gap-2">
          <span
            data-testid="shimmer"
            className="animate-shimmer block h-3 rounded-sm bg-[linear-gradient(90deg,var(--fill)_0%,var(--fill-hover)_40%,var(--fill)_80%)] bg-size-[300%_100%]"
          />
          <Label>animate-shimmer</Label>
        </div>
        <div className="flex w-48 flex-col gap-2">
          <div className="relative h-0.5 overflow-hidden bg-champ/20">
            <span className="animate-load absolute inset-y-0 -left-2/5 w-2/5 bg-champ motion-reduce:left-0 motion-reduce:w-full" />
          </div>
          <Label>animate-load</Label>
        </div>
        <div className="flex flex-col gap-2">
          <span className="animate-rise rounded-md bg-surface px-3 py-2 text-label">Rises in</span>
          <Label>animate-rise</Label>
        </div>
        <div className="flex flex-col gap-2">
          <span className="animate-fade rounded-md bg-surface px-3 py-2 text-label">Fades in</span>
          <Label>animate-fade</Label>
        </div>
        <div className="flex flex-col gap-2">
          <span className="animate-spin-fast inline-block size-3.5 rounded-full border-2 border-champ/25 border-t-champ" />
          <Label>animate-spin-fast</Label>
        </div>
      </div>
    </Section>
  </>
);

export default UtilitiesSection;
