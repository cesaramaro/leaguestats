"use client";

import AccentBorder from "@/components/ui/accent-border";
import { useChampionKey, useDDragonVersion } from "@/components/ui/ddragon-version";
import { championIcon } from "@/lib/ddragon/urls";
import type { PlayerSummary } from "@/lib/riot/match-summary";

interface ChampionIconProps {
  player?: PlayerSummary;
  color?: string;
}

const ChampionIcon = ({ player, color }: ChampionIconProps) => {
  const version = useDDragonVersion();
  const championKey = useChampionKey(player?.championId ?? -1, player?.championName ?? "");
  if (!player) {
    return (
      <div data-name="left-side-icons" className="h-100 w-100 shrink-0 md:w-1/6 md:shrink relative animate-pulse">
        <AccentBorder className="rounded-full w-100 h-100" borderRadius="16px" borderWidth="4px">
          <div data-name="champion-icn" className="h-full w-full rounded-xl" />
        </AccentBorder>
        <AccentBorder className="absolute left-[1.938rem] top-80 h-35 w-35" borderRadius={"9999px"} borderWidth="4px">
          <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold" />
        </AccentBorder>
      </div>
    );
  }

  const croppedImage = {
    backgroundImage: `url(${championIcon(version, championKey)})`,
    backgroundPosition: "center",
    backgroundSize: "6.50rem",
  };
  return (
    <div data-name="left-side-icons" className="h-100 w-100 shrink-0 md:w-1/6 md:shrink relative">
      <AccentBorder className="rounded-full w-100 h-100" borderRadius="16px" borderWidth="4px" color={color}>
        <div data-name="champion-icn" className="h-full w-full rounded-xl" style={croppedImage} />
      </AccentBorder>
      <AccentBorder
        className="absolute left-[1.938rem] top-80 h-35 w-35"
        borderRadius={"9999px"}
        borderWidth="4px"
        color={color}
      >
        <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold">
          {player.champLevel}
        </p>
      </AccentBorder>
    </div>
  );
};

export default ChampionIcon;
