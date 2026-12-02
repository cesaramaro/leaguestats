"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { useDDragonVersion } from "@/components/ui/ddragon-version";
import { itemIcon } from "@/lib/ddragon/urls";

interface ItemProps {
  item?: number;
  color?: CSSProperties;
}

/** One item slot. Item 0 means an empty slot. */
const Item = ({ item, color }: ItemProps) => {
  const version = useDDragonVersion();
  return (
    <div className="flex flex-col items-center">
      <span className="h-40 w-40 rounded-lg overflow-hidden flex" style={color}>
        {item ? <Image src={itemIcon(version, item)} alt="" width={40} height={40} /> : null}
      </span>
    </div>
  );
};

export default Item;
