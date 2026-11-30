import { darken } from '@/lib/color'
import type { Participant } from '@/lib/riot/types'
import Item from './Item'

export default function ItemSet({ player, color }: { player?: Participant; color?: string }) {
    if (!player) {
        return (
            <div className="animate-pulse">
                <div className="flex justify-between gap-1">
                    <Item /><Item /><Item />
                </div>
                <div className="flex justify-between gap-1 pt-1 w-max">
                    <Item /><Item /><Item />
                </div>
            </div>
        )
    }

    // one background style for all six slots, from the page colour
    const colorStyle = { backgroundColor: darken(color, 10) }

    return (
        <div>
            <div className="flex justify-between gap-1">
                <Item item={player.item0} color={colorStyle} />
                <Item item={player.item1} color={colorStyle} />
                <Item item={player.item2} color={colorStyle} />
            </div>
            <div className="flex justify-between gap-1 pt-1 w-max">
                <Item item={player.item3} color={colorStyle} />
                <Item item={player.item4} color={colorStyle} />
                <Item item={player.item5} color={colorStyle} />
            </div>
        </div>
    )
}
