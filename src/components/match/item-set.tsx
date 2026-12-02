import type { PlayerSummary } from "@/lib/riot/match-summary";
import Item from "./item";

interface ItemSetProps {
  player?: PlayerSummary;
  version?: string;
}

const ItemSet = ({ player, version }: ItemSetProps) => {
  if (!player) {
    return (
      <div className="animate-pulse">
        <div className="flex justify-between gap-1">
          <Item />
          <Item />
          <Item />
        </div>
        <div className="flex justify-between gap-1 pt-1 w-max">
          <Item />
          <Item />
          <Item />
        </div>
      </div>
    );
  }

  // one background for all six slots: the page tint, darker (set by ProfileTint)
  const style = { backgroundColor: "var(--champ-dark, #000000)" };

  return (
    <div>
      <div className="flex justify-between gap-1">
        <Item item={player.items[0]} version={version} style={style} />
        <Item item={player.items[1]} version={version} style={style} />
        <Item item={player.items[2]} version={version} style={style} />
      </div>
      <div className="flex justify-between gap-1 pt-1 w-max">
        <Item item={player.items[3]} version={version} style={style} />
        <Item item={player.items[4]} version={version} style={style} />
        <Item item={player.items[5]} version={version} style={style} />
      </div>
    </div>
  );
};

export default ItemSet;
