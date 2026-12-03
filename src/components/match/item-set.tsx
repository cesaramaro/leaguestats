import { darken } from "@/lib/color";
import type { PlayerSummary } from "@/lib/riot/match-summary";
import Item from "./item";

interface ItemSetProps {
  player?: PlayerSummary;
  color?: string;
}

const ItemSet = ({ player, color }: ItemSetProps) => {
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

  // one background style for all six slots, from the page color
  const colorStyle = { backgroundColor: darken(color, 10) };

  return (
    <div>
      <div className="flex justify-between gap-1">
        <Item item={player.items[0]} color={colorStyle} />
        <Item item={player.items[1]} color={colorStyle} />
        <Item item={player.items[2]} color={colorStyle} />
      </div>
      <div className="flex justify-between gap-1 pt-1 w-max">
        <Item item={player.items[3]} color={colorStyle} />
        <Item item={player.items[4]} color={colorStyle} />
        <Item item={player.items[5]} color={colorStyle} />
      </div>
    </div>
  );
};

export default ItemSet;
