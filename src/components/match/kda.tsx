import type { PlayerSummary } from "@/lib/riot/match-summary";

interface KDAProps {
  player?: PlayerSummary;
  gameMode?: string;
}

const KDA = ({ player, gameMode }: KDAProps) => {
  if (!player) {
    return (
      <div className="flex flex-1 md:flex-initial md:w-2/6 flex-col justify-center center">
        <p className="" />
        <p className="flex mb-1 text-2xl font-bold"> </p>
        <p className="flex mb-1 text-1xl" />
      </div>
    );
  }

  const { kills, deaths, assists } = player;
  const kda = deaths === 0 ? "Perfect" : ((kills + assists) / deaths).toFixed(1);

  return (
    <div className="flex flex-1 md:flex-initial md:w-2/6 flex-col justify-center center">
      <p className="">{gameMode}</p>
      <p className="flex mb-1 text-2xl font-bold">
        {kills}/{deaths}/{assists}
      </p>
      <p className="flex mb-1 text-1xl">{kda} KDA</p>
    </div>
  );
};

export default KDA;
