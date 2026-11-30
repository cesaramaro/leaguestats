import AccentBorder from "@/components/ui/AccentBorder";
import Card from "@/components/ui/Card";
import { fitGameId } from "@/lib/fitGameId";
import type { SummonerProfile } from "@/lib/riot/types";

export default function SummonerCard({ profile, color }: { profile: SummonerProfile; color?: string }) {
  const summonerInfo = profile.summoner;
  const rankedInfo = profile.ranked[0];
  const name = `${profile.account.gameName} #${profile.account.tagLine}`;
  const level = summonerInfo.summonerLevel;
  const icon = `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/profile-icons/${summonerInfo.profileIconId}.jpg`;
  let rank = "Unranked";
  let division = "",
    lp = "",
    wins = "",
    losses = "",
    winrate = "",
    rankedIconBorder = "";

  if (rankedInfo) {
    rank = rankedInfo.tier;
    division = rankedInfo.rank;
    lp = `${rankedInfo.leaguePoints} LP`;
    wins = `${rankedInfo.wins}W /`;
    losses = `${rankedInfo.losses}L`;
    winrate = ((rankedInfo.wins / (rankedInfo.wins + rankedInfo.losses)) * 100).toFixed(2) + "% winrate";
    const lowercaseRank = rank.toLowerCase();
    rankedIconBorder = `https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/ranked-emblem/wings/wings_${lowercaseRank}.png`;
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
                {/* eslint-disable-next-line @next/next/no-img-element -- Community Dragon art, replaced by Data Dragon in NER-9 */}
                <img className="object-cover rounded-full" src={icon} alt="" />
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
        </div>

        {/* Rank Border, Icon, and Level */}
        <div data-name="icon-lvl" className="flex relative w-xs justify-center">
          <div className="absolute z-10">
            {/* eslint-disable-next-line @next/next/no-img-element -- Community Dragon art, replaced by Data Dragon in NER-9 */}
            <img className="justify-center object-cover mt-[-13.4rem] h-116" src={rankedIconBorder} alt="" />
          </div>
          <div className="relative">
            <AccentBorder
              name="player-icon"
              className="flex w-32"
              color={color}
              borderRadius="99999px"
              borderWidth="4px"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- Community Dragon art, replaced by Data Dragon in NER-9 */}
              <img className="object-cover rounded-full" src={icon} alt="" />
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
}
