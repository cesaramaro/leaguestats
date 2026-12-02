import Image from "next/image";
import type { CSSProperties } from "react";
import { FALLBACK_VERSION, itemIcon } from "@/lib/ddragon/urls";

interface ItemProps {
  item?: number;
  version?: string;
  style?: CSSProperties;
}

/** One item slot. Item 0 means an empty slot. */
const Item = ({ item, version = FALLBACK_VERSION, style }: ItemProps) => {
  return (
    <div className="flex flex-col items-center">
      <span className="h-[2.5rem] w-[2.5rem] rounded-[0.5rem] overflow-hidden flex" style={style}>
        {item ? <Image src={itemIcon(version, item)} alt="" width={40} height={40} /> : null}
      </span>
    </div>
  );
};

export default Item;
