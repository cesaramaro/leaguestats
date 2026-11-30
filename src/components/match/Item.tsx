import Image from "next/image";
import type { CSSProperties } from "react";

export default function Item({ item, color }: { item?: number; color?: CSSProperties }) {
  if (!item) {
    return (
      <div className="flex flex-col items-center">
        <span className="h-40 w-40 rounded-lg overflow-hidden flex" style={color} />
      </div>
    );
  }
  const itemURL = getIconURL(item) ?? "x";
  return (
    <div className="flex flex-col items-center">
      {" "}
      <span className="h-40 w-40 rounded-lg overflow-hidden flex" style={color}>
        <Image src={itemURL} alt="summoner item" width={40} height={40} />
      </span>
    </div>
  );
}

function getIconURL(iconID: number): string | undefined {
  if (iconID === 0) {
    return;
  }
  return `https://ddragon.leagueoflegends.com/cdn/12.6.1/img/item/${iconID}.png`;
}
