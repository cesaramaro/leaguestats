import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProfile } from "@/lib/riot/client";
import { isRegion } from "@/lib/riot/regions";
import SummonerView from "./SummonerView";

interface Props {
  params: Promise<{ region: string; summoner: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { summoner } = await params;
  return { title: decodeURIComponent(summoner) };
}

export default async function SummonerPage({ params }: Props) {
  const { region, summoner } = await params;
  if (!isRegion(region)) {
    notFound();
  }

  const data = await getProfile(region, decodeURIComponent(summoner));
  if (!data) {
    notFound();
  }

  return <SummonerView profile={data.profile} matches={data.matches} />;
}
