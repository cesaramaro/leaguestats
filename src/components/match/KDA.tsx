import type { Participant } from '@/lib/riot/types'

export default function KDA({ player, gameMode }: { player?: Participant; gameMode?: string }) {
    if (!player) {
        return (
            <div className="flex w-2/6 flex-col justify-center center">
                <p className=""></p>
                <p className="flex mb-1 text-2xl font-bold"> </p>
                <p className="flex mb-1 text-1xl"></p>
            </div>
        )
    }

    const { kills, deaths, assists } = player
    const kda = deaths === 0 ? 'Perfect' : ((kills + assists) / deaths).toFixed(1)

    return (
        <div className="flex w-2/6 flex-col justify-center center">
            <p className="">{gameMode}</p>
            <p className="flex mb-1 text-2xl font-bold">{kills}/{deaths}/{assists}</p>
            <p className="flex mb-1 text-1xl">{kda} KDA</p>
        </div>
    )
}
