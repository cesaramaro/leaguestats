import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import TokensSection from "./tokens-section";
import AtomsSection from "./atoms-section";
import MoleculesSection from "./molecules-section";
import UtilitiesSection from "./utilities-section";

/** When this request rendered, so the time samples read the same on every visit. */
const renderedAt = () => Date.now();

export const metadata: Metadata = { title: "Design system", robots: { index: false, follow: false } };

/**
 * A preview of the design system's tokens and components, for checking them in a browser and for the
 * end-to-end screenshots. It only exists where `DESIGN_PREVIEW=1` is set (the end-to-end tests set it,
 * and so can `npm run dev`); everywhere else, including production, it's a 404.
 */
const DesignPage = async () => {
  // Read the flag per request, not once at build time.
  await connection();
  if (process.env.DESIGN_PREVIEW !== "1") {
    notFound();
  }
  return (
    <main className="mx-auto flex max-w-[1160px] flex-col gap-12 px-4 py-8 sm:px-6">
      <h1 className="font-display font-expanded text-title">Design system</h1>
      <div id="tokens" className="flex flex-col gap-12">
        <TokensSection />
      </div>
      <div id="utilities" className="flex flex-col gap-12">
        <UtilitiesSection />
      </div>
      <div id="atoms" className="flex flex-col gap-12">
        <AtomsSection now={renderedAt()} />
      </div>
      <div id="molecules" className="flex flex-col gap-12">
        <MoleculesSection />
      </div>
    </main>
  );
};

export default DesignPage;
