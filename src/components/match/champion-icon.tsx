import AccentBorder from "@/components/ui/accent-border";
import { FALLBACK_VERSION, championIcon } from "@/lib/ddragon/urls";
import type { PlayerSummary } from "@/lib/riot/match-summary";

interface ChampionIconProps {
  player?: PlayerSummary;
  version?: string;
}

const ChampionIcon = ({ player, version = FALLBACK_VERSION }: ChampionIconProps) => {
  if (!player) {
    return (
      <div data-name="left-side-icons" className="size-25 shrink-0 md:w-1/6 md:shrink relative animate-pulse">
        <AccentBorder className="rounded-full size-25" borderRadius="16px" borderWidth="4px">
          <div data-name="champion-icn" className="size-full rounded-xl" />
        </AccentBorder>
        <AccentBorder className="absolute left-8 top-20 size-9" borderRadius={"9999px"} borderWidth="4px">
          <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold" />
        </AccentBorder>
      </div>
    );
  }

  const croppedImage = {
    backgroundImage: `url(${championIcon(version, player.championKey)})`,
    backgroundPosition: "center",
    backgroundSize: "6.50rem",
  };
  return (
    <div data-name="left-side-icons" className="size-25 shrink-0 md:w-1/6 md:shrink relative">
      <AccentBorder className="rounded-full size-25" borderRadius="16px" borderWidth="4px">
        <div data-name="champion-icn" className="size-full rounded-xl" style={croppedImage} />
      </AccentBorder>
      <AccentBorder className="absolute left-8 top-20 size-9" borderRadius={"9999px"} borderWidth="4px">
        <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold">
          {player.champLevel}
        </p>
      </AccentBorder>
    </div>
  );
};

export default ChampionIcon;
