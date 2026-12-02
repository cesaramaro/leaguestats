"use client";

import Image from "next/image";
import AccentBorder from "@/components/ui/accent-border";
import { useDDragonVersion } from "@/components/ui/ddragon-version";
import { profileIcon } from "@/lib/ddragon/urls";
import Card from "@/components/ui/card";
import { fitGameId } from "@/lib/fit-game-id";
import type { SummonerProfile } from "@/lib/riot/types";

/** Tiers with an official emblem in public/images/rank. Emerald's file is still missing. */
const EMBLEMS = new Set([
  "iron",
  "bronze",
  "silver",
  "gold",
  "platinum",
  "diamond",
  "master",
  "grandmaster",
  "challenger",
]);

interface SummonerCardProps {
  profile: SummonerProfile;
  color?: string;
}

const SummonerCard = ({ profile, color }: SummonerCardProps) => {
  const version = useDDragonVersion();
  const summonerInfo = profile.summoner;
  const rankedInfo = profile.ranked[0];
  const name = `${profile.account.gameName} #${profile.account.tagLine}`;
  const level = summonerInfo.summonerLevel;
  const icon = profileIcon(version, summonerInfo.profileIconId);
  let rank = "Unranked";
  let division = "",
    lp = "",
    wins = "",
    losses = "",
    winrate = "",
    emblem = "";

  if (rankedInfo) {
    rank = rankedInfo.tier;
    division = rankedInfo.rank;
    lp = `${rankedInfo.leaguePoints} LP`;
    wins = `${rankedInfo.wins}W /`;
    losses = `${rankedInfo.losses}L`;
    const games = rankedInfo.wins + rankedInfo.losses;
    winrate = games > 0 ? `${((rankedInfo.wins / games) * 100).toFixed(2)}% winrate` : "No games yet";
    // Riot's official ranked emblems, shipped in public/images/rank.
    emblem = EMBLEMS.has(rank.toLowerCase()) ? `/images/rank/${rank.toLowerCase()}.png` : "";
  }

  // * creates correct string for fontSize style
  const fontSize = {
    fontSize: `${fitGameId(name)}px`,
    lineHeight: `${fitGameId(name)}px`,
  };

  //if user unranked return this card
  if (rank === "Unranked") {
    return (
      <div className="font-semibold">
        {/* Username, Rank and Division, LP, Ranked Border, User Icon, User Level, Win rate */}
        <Card className="flex flex-col justify-between center p-12 w-300 shadow-lg gap-4" color={color}>
          {/* Rank Border, Icon, and Level */}
          <div data-name="icon-lvl" className="flex relative h-fill justify-center">
            <div className="relative">
              <AccentBorder
                name="player-icon"
                className="flex w-150 h-150"
                color={color}
                borderRadius="99999px"
                borderWidth="4px"
              >
                <Image className="object-cover rounded-full" src={icon} alt="" width={150} height={150} />
              </AccentBorder>
              <AccentBorder
                name="player-level"
                className="absolute h-45 w-45 left-0 bottom-0 z-10"
                color={color}
                borderRadius="99999px"
                borderWidth="4px"
              >
                <p className="flex text-center place-items-center justify-center h-full font-bold">{level}</p>
              </AccentBorder>
            </div>
          </div>

          {/* User and rank */}
          <span
            className="flex w-full place-content-center whitespace-nowrap font-bold"
            id="summoner-name"
            style={fontSize}
          >
            {name}
          </span>

          <div className="flex flex-col text-2xl justify-center text-center center">
            <p>Unranked</p>
          </div>
        </Card>
      </div>
    );
  }

  // else when ranked
  return (
    <div className="font-semibold">
      {/* Username, Rank and Division, LP, Ranked Border, User Icon, User Level, Win rate */}
      <Card className="flex flex-col justify-between center p-12 w-300 shadow-lg gap-4" color={color}>
        {/* User and rank */}
        <span
          className="flex w-full place-content-center whitespace-nowrap font-bold"
          id="summoner-name"
          style={fontSize}
        >
          {name}
        </span>

        <div className="flex flex-col mb-1 mt-2 text-2xl justify-center text-center center">
          <p>
            {rank} {division}
          </p>
          <p>{lp}</p>
          {emblem ? (
            <Image className="mx-auto mt-2 h-28 w-auto" src={emblem} alt={`${rank} emblem`} width={112} height={112} />
          ) : null}
        </div>

        {/* Rank Border, Icon, and Level */}
        <div data-name="icon-lvl" className="flex relative w-xs justify-center">
          <div className="relative">
            <AccentBorder
              name="player-icon"
              className="flex w-32"
              color={color}
              borderRadius="99999px"
              borderWidth="4px"
            >
              <Image className="object-cover rounded-full" src={icon} alt="" width={128} height={128} />
            </AccentBorder>
            <AccentBorder
              name="player-level"
              className="absolute h-40 w-40 left-[35%] -bottom-6 z-10"
              color={color}
              borderRadius="99999px"
              borderWidth="4px"
            >
              <p className="flex text-center place-items-center justify-center h-full  font-bold">{level}</p>
            </AccentBorder>
          </div>
        </div>

        {/* Win rate */}
        <div className="flex flex-col mt-5 text-2xl justify-center text-center text-white">
          <p>{winrate}</p>
          <p>
            {wins} {losses}
          </p>
        </div>
      </Card>
    </div>
  );
};

export default SummonerCard;
