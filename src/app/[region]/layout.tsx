import { notFound } from "next/navigation";
import { isRegion } from "@/lib/riot/regions";

/** Rejects unknown regions here, above the profile's loading screen, so they get a real 404. */
export default async function RegionLayout({ children, params }: LayoutProps<"/[region]">) {
  const { region } = await params;
  if (!isRegion(region)) {
    notFound();
  }
  return children;
}
