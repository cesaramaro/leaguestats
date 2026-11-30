import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProfile } from "@/lib/riot/client";
import { isRegion } from "@/lib/riot/regions";
import { parseRiotId } from "@/lib/riot/riotId";
import SummonerView from "./SummonerView";

interface Props {
  params: Promise<{ region: string; summoner: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { summoner } = await params;
  const name = decodeURIComponent(summoner);
  const sep = name.lastIndexOf("-");
  return { title: sep === -1 ? name : `${name.slice(0, sep)} #${name.slice(sep + 1)}` };
}

export default async function SummonerPage({ params }: Props) {
  const { region, summoner } = await params;
  if (!isRegion(region)) {
    notFound();
  }
  const riotId = parseRiotId(decodeURIComponent(summoner), region, "url");
  if (!riotId) {
    notFound();
  }

  const data = await getProfile(region, riotId);
  if (!data) {
    notFound();
  }

  return <SummonerView profile={data.profile} matches={data.matches} />;
}
