"use client";

import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { redactEvent } from "@/lib/analytics";

/**
 * Page views and visitors (Vercel Web Analytics) and real-user Core Web Vitals (Speed Insights).
 * A client component because `beforeSend` is a function, which a server component can't pass down;
 * it keeps Riot IDs out of the reported URLs.
 */
const VercelInsights = () => (
  <>
    <Analytics beforeSend={redactEvent} />
    <SpeedInsights beforeSend={redactEvent} />
  </>
);

export default VercelInsights;
