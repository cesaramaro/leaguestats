import AccentBorder from '@/components/ui/AccentBorder'
import type { Participant } from '@/lib/riot/types'

export default function ChampionIcon({ player, color }: { player?: Participant; color?: string }) {
    if (!player) {
        return (
            <div data-name="left-side-icons" className="h-100 w-1/6 relative animate-pulse">
                <AccentBorder className="rounded-full w-100 h-100" borderRadius='16px' borderWidth='4px'>
                    <div data-name="champion-icn" className='h-full w-full rounded-xl'></div>
                </AccentBorder>
                <AccentBorder className="absolute left-[1.938rem] top-80 h-35 w-35" borderRadius={'9999px'} borderWidth='4px'>
                    <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold"></p>
                </AccentBorder>
            </div>
        )
    }

    // TODO(NER-9): Community Dragon -> Data Dragon
    const championIcon = `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-icons/${player.championId}.png`
    const croppedImage = {
        backgroundImage: 'url(' + championIcon + ')',
        backgroundPosition: 'center',
        backgroundSize: '6.50rem'
    }
    return (
        <div data-name="left-side-icons" className="h-100 w-1/6 relative">
            <AccentBorder className="rounded-full w-100 h-100" borderRadius='16px' borderWidth='4px' color={color}>
                <div data-name="champion-icn" className='h-full w-full rounded-xl' style={croppedImage}></div>
            </AccentBorder>
            <AccentBorder className="absolute left-[1.938rem] top-80 h-35 w-35" borderRadius={'9999px'} borderWidth='4px' color={color}>
                <p data-name="player-level" className="flex text-center place-items-center justify-center h-full font-bold">{player.champLevel}</p>
            </AccentBorder>
        </div>
    )
}
