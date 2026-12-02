import Image from "next/image";
import { runeStyleIcon } from "@/lib/ddragon/urls";
import type { PlayerSummary } from "@/lib/riot/match-summary";

interface SpellsProps {
  player?: PlayerSummary;
}

const Spells = ({ player }: SpellsProps) => {
  if (!player) {
    return (
      <div className="flex 1/6">
        {/* Summoner Spells */}
        <div className="flex flex-col justify-center gap-1 w-max">
          <span className="flex h-[1.875rem] rounded-[0.5rem] overflow-hidden" />
          <span className="flex h-[1.875rem] rounded-[0.5rem] overflow-hidden" />
        </div>

        {/* Runes */}
        <div className="flex flex-col justify-center pl-1 w-max">
          <span className="flex h-[1.25rem] rounded-[0.5rem] overflow-hidden" />
          <span className="flex h-[1.25rem] rounded-[0.5rem] overflow-hidden" />
        </div>
      </div>
    );
  }

  const [primaryStyle, secondaryStyle] = player.runeStyles;

  const rune1 = runeStyleIcon(primaryStyle);
  const rune2 = runeStyleIcon(secondaryStyle);

  const dSpell = getSummonerSpellURL(player.spells[0]);
  const fSpell = getSummonerSpellURL(player.spells[1]);

  return (
    <div className="flex 1/6">
      {/* Summoner Spells */}
      <div className="flex flex-col justify-center gap-1 w-max">
        <span className="flex h-[1.875rem] rounded-[0.5rem] overflow-hidden">
          <Image className="object-cover" src={dSpell} alt="" width={30} height={30} />
        </span>
        <span className="flex h-[1.875rem] rounded-[0.5rem] overflow-hidden">
          <Image className="object-cover" src={fSpell} alt="" width={30} height={30} />
        </span>
      </div>

      {/* Runes */}
      <div className="flex flex-col justify-center pl-1 w-max">
        <span className="flex h-[1.25rem] rounded-[0.5rem] overflow-hidden">
          {rune1 ? <Image className="object-cover" src={rune1} alt="" width={20} height={20} /> : null}
        </span>
        <span className="flex h-[1.25rem] rounded-[0.5rem] overflow-hidden">
          {rune2 ? <Image className="object-cover" src={rune2} alt="" width={20} height={20} /> : null}
        </span>
      </div>
    </div>
  );
};

export default Spells;

function getSummonerSpellURL(summonerSpellID: number): string {
  return `/images/spell/summoner${summonerSpellID}.png`;
}
