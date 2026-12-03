import Section, { Specimen } from "./section";

const CUT_CLASSES = ["cut-xs", "cut-sm", "cut-md", "cut-lg"] as const;

/** The signature utilities, each on its own, over a strip of champ so the glass has something to blur. */
const UtilitiesSection = () => (
  <>
    <Section title="Chamfer" id="chamfer">
      <div className="flex flex-wrap items-end gap-5">
        {CUT_CLASSES.map((cut) => (
          <Specimen key={cut} name={cut}>
            <span className={`chamfer ${cut} block size-20 bg-champ`} />
          </Specimen>
        ))}
        <Specimen name="focus: inset champ ring">
          <button
            type="button"
            data-testid="chamfer-focus"
            className="chamfer cut-md h-10 bg-fill-hover px-5 text-label text-ink"
          >
            Tab to me
          </button>
        </Specimen>
      </div>
    </Section>

    <Section title="Glass and lit edge" id="glass">
      <div className="relative grid gap-5 overflow-hidden rounded-lg p-5 sm:grid-cols-3">
        <div aria-hidden className="absolute inset-y-0 left-1/4 w-1/2 -skew-x-12 bg-champ" />
        <Specimen name="glass lit-edge" className="glass lit-edge relative rounded-lg p-5" />
        <Specimen name="glass-plain lit-edge" className="glass-plain lit-edge relative rounded-lg p-5" />
        <Specimen
          name="lit-edge-hover (hover me)"
          className="glass lit-edge lit-edge-hover relative rounded-lg p-5 transition-shadow hover:shadow-card-hover"
        />
      </div>
    </Section>

    <Section title="Outcomes and type on art" id="outcomes">
      <div className="flex flex-wrap items-center gap-8">
        <Specimen name="won: filled">
          <span className="font-display text-result text-champ">W</span>
        </Specimen>
        <Specimen name="text-hollow">
          <span className="font-display text-result text-hollow">L</span>
        </Specimen>
        <Specimen name="hatch">
          <span className="hatch chamfer cut-xs grid size-10 place-items-center font-mono text-data text-ink-faint">
            R
          </span>
        </Specimen>
        <Specimen name="text-shadow-art" className="rounded-lg bg-ink-muted p-4">
          <span className="font-display font-expanded text-title text-ink text-shadow-art">Ahri</span>
        </Specimen>
      </div>
    </Section>

    <Section title="Masks, scrolling and strokes" id="masks">
      <div className="grid gap-5 sm:grid-cols-3">
        <Specimen name="mask-slice">
          <span className="mask-slice block h-16 bg-champ" />
        </Specimen>
        <Specimen name="mask-fade-r scrollbar-none" className="min-w-0">
          <div className="mask-fade-r scrollbar-none flex gap-2 overflow-x-auto">
            {["Summary", "History", "Pool", "Live", "Recaps", "Settings"].map((tab) => (
              <span key={tab} className="chamfer cut-sm shrink-0 bg-fill px-3 py-2 text-label">
                {tab}
              </span>
            ))}
          </div>
        </Specimen>
        <Specimen name="vector-ns">
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="h-16 w-full text-champ" aria-hidden>
            <polyline
              points="0,16 20,12 40,14 60,6 80,8 100,2"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="vector-ns"
            />
          </svg>
        </Specimen>
      </div>
    </Section>

    <Section title="Motion" id="motion">
      <div className="flex flex-wrap items-center gap-8">
        <Specimen name="skeleton" className="w-48">
          <span data-testid="shimmer" className="skeleton block h-3 rounded-sm" />
        </Specimen>
        <Specimen name="animate-load" className="w-48">
          <div className="relative h-0.5 overflow-hidden bg-champ/20">
            <span className="animate-load absolute inset-y-0 -left-2/5 w-2/5 bg-champ motion-reduce:left-0 motion-reduce:w-full" />
          </div>
        </Specimen>
        <Specimen name="animate-rise">
          <span className="animate-rise rounded-md bg-surface px-3 py-2 text-label">Rises in</span>
        </Specimen>
        <Specimen name="animate-fade">
          <span className="animate-fade rounded-md bg-surface px-3 py-2 text-label">Fades in</span>
        </Specimen>
        <Specimen name="animate-spin-fast">
          <span className="animate-spin-fast inline-block size-3.5 rounded-full border-2 border-champ/25 border-t-champ" />
        </Specimen>
      </div>
    </Section>
  </>
);

export default UtilitiesSection;
