import type { MatchCellProps } from './types'
import { useMatchDetails, findSummonerParticipantID } from '../../hooks/helper'

export default function KDA({ user, matchID, color }: MatchCellProps) {
    const { match, isLoading, isError } = useMatchDetails({user, matchID})
    if (!user && !matchID && !color) {
        return(
            <div className="flex w-2/6 flex-col justify-center center">
            <p className=""></p>
            <p className="flex mb-1 text-2xl font-bold"> </p>
            <p className="flex mb-1 text-1xl"></p>
        </div>
        )
    }
    if (isLoading) return <div></div>
    if (isError || !match || !user) return <div>No matches found :(</div>

    const participantID = findSummonerParticipantID(match.info.participants, user)
    const player = match.info.participants[participantID]
    if (!player) return <div>Something went wrong</div>
    const gamemode = match.info.gameMode || 'x'
    const { kills, deaths, assists } = player
    const kda = deaths === 0 ? 'Perfect' : ((kills + assists) / deaths).toFixed(1)

    return (
        <div className="flex w-2/6 flex-col justify-center center">
            <p className="">{gamemode}</p>
            <p className="flex mb-1 text-2xl font-bold">{kills}/{deaths}/{assists}</p>
            <p className="flex mb-1 text-1xl">{kda} KDA</p>
        </div>
    )
}