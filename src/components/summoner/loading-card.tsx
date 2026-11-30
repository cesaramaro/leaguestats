import AccentBorder from "@/components/ui/accent-border";
import Card from "@/components/ui/card";

const LoadingCard = () => {
  return (
    <div className="font-semibold">
      {/* Profile icon, level icon, username, rank icon, rank+division, LP, winrate */}
      <Card className="flex flex-col justify-between center p-12 w-[18.75rem] animate-pulse">
        <div data-name="icon-lvl" className="flex relative h-fill w-fill mb-2 justify-center">
          <AccentBorder
            name="player-icon"
            className="flex w-[9.375rem] h-[9.375rem]"
            borderRadius="99999px"
            borderWidth="4px"
          />
          <AccentBorder
            name="player-level"
            className="absolute h-[2.813rem] w-[2.813rem] left-1 bottom-1"
            borderRadius="99999px"
            borderWidth="4px"
          >
            <p className="flex text-center place-items-center justify-center h-full font-bold" />
          </AccentBorder>
        </div>
        {/* User and rank */}
        <span className="flex w-full place-content-center" id="summoner-name" />

        {/* Rank icon */}
        <div data-name="ranked-icon" className="flex h-fill w-fill justify-center" />

        {/* Win rate */}
        <div className="flex flex-col mb-1 text-2xl justify-center text-center text-gray-300">
          <p> </p>
          <p> </p>
        </div>
      </Card>
    </div>
  );
};

export default LoadingCard;
