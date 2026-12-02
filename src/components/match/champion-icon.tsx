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
      <div data-name="left-side-icons" className="h-[6.25rem] w-1/6 relative animate-pulse">
        <AccentBorder className="rounded-full w-[6.25rem] h-[6.25rem]" borderRadius="16px" borderWidth="4px">
          <div data-name="champion-icn" className="h-full w-full rounded-xl" />
        </AccentBorder>
        <AccentBorder
          className="absolute left-[1.938rem] top-[5rem] h-[2.188rem] w-[2.188rem]"
          borderRadius={"9999px"}
          borderWidth="4px"
        >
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
    <div data-name="left-side-icons" className="h-[6.25rem] w-1/6 relative">
      <AccentBorder className="rounded-full w-[6.25rem] h-[6.25rem]" borderRadius="16px" borderWidth="4px">
        <div data-name="champion-icn" className="h-full w-full rounded-xl" style={croppedImage} />
      </AccentBorder>
      <AccentBorder
        className="absolute left-[1.938rem] top-[5rem] h-[2.188rem] w-[2.188rem]"
        borderRadius={"9999px"}
        borderWidth="4px"
      >
        <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold">
          {player.champLevel}
        </p>
      </AccentBorder>
    </div>
  );
};

export default ChampionIcon;
