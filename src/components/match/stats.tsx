import MinionIcon from "@/assets/icons/minion-icon.svg";
import GoldIcon from "@/assets/icons/gold-icon.svg";
import DamageIcon from "@/assets/icons/damage-icon.svg";
import KpIcon from "@/assets/icons/kp-icon.svg";
import type { Participant } from "@/lib/riot/types";

interface StatsProps {
  player?: Participant;
}

const Stats = ({ player }: StatsProps) => {
  if (!player) {
    return (
      <div className="flex flex-col justify-center text-xs flex-1 md:flex-initial md:w-1/6">
        <p />
        <p />
        <p />
        <p />
      </div>
    );
  }

  const cs = player.totalMinionsKilled || "0";
  const gold = getFormattedNumber(player.goldEarned) || "0";
  const damage = getFormattedNumber(player.totalDamageDealt) || "0";
  const kp = "x";

  return (
    <div className="flex flex-col justify-center text-xs flex-1 md:flex-initial md:w-1/6">
      <p className="flex text-blue-300">
        <span className="h-3 center pr-1">
          <MinionIcon height="100%" />
        </span>
        {cs} CS
      </p>
      <p className="flex text-yellow-300">
        <span className="h-3 center pr-1">
          <GoldIcon height="100%" />
        </span>
        {gold} gold
      </p>
      <p className="flex text-red-400">
        <span className="h-3 center pr-1">
          <DamageIcon height="100%" />
        </span>
        {damage} dmg
      </p>
      <p className="flex text-amber-500">
        <span className="h-3 center pr-1">
          <KpIcon height="100%" />
        </span>
        {kp}% kp
      </p>
    </div>
  );
};

export default Stats;

function getFormattedNumber(number: number): string {
  let formatted = "";

  if (number >= 100000) {
    formatted = `${Math.floor(number / 1000)}k`;
  } else if (number >= 1000) {
    formatted = `${(number / 1000).toFixed(1)}k`;
  } else {
    formatted = String(number);
  }
  return formatted;
}
