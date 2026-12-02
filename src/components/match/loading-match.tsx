import Card from "@/components/ui/card";
import ItemSet from "./item-set";
import ChampionIcon from "./champion-icon";
import Spells from "./spells";
import KDA from "./kda";
import Stats from "./stats";
import Time from "./time";

const LoadingMatch = () => {
  return (
    <Card className="flex flex-wrap md:flex-nowrap items-center gap-x-4 gap-y-3 w-full md:h-150 md:w-700 center md:gap-4 text-gray-200 font-semibold shadow-lg hover:shadow-xl animate-pulse">
      <ChampionIcon />
      <Spells />
      <KDA />
      <ItemSet />
      <Stats />
      <Time />
    </Card>
  );
};

export default LoadingMatch;
