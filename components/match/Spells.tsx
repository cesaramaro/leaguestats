import type { MatchCellProps } from './types'
import { useMatchDetails, findSummonerParticipantID } from '../../hooks/helper'

export default function Spells({ user, matchID, color }: MatchCellProps) {
    const { match, isLoading, isError } = useMatchDetails({user, matchID})
    if (!user && !matchID && !color) {
        return(
            <div className='flex 1/6'>
            {/* Summoner Spells */}
            <div className="flex flex-col justify-center gap-1 w-max">
                <span className="flex h-30 rounded-lg overflow-hidden"></span>
                <span className="flex h-30 rounded-lg overflow-hidden"></span>
            </div>

            {/* Runes */}
            <div className="flex flex-col justify-center pl-1 w-max">
                <span className="flex h-20 rounded-lg overflow-hidden"></span>
                <span className="flex h-20 rounded-lg overflow-hidden"></span>
            </div>
        </div>
        )
    }

    if (isLoading) return <div></div>
    if (isError || !match || !user) return <div>No match :(</div>

    const participantID = findSummonerParticipantID(match.info.participants, user)
    const player = match.info.participants[participantID]
    if (!player) return <div>Something went wrong</div>
    const primaryStyle = player.perks.styles[0]?.style ?? 0
    const secondaryStyle = player.perks.styles[1]?.style ?? 0

    const rune1 = getRuneURL(primaryStyle)
    const rune2 = getRuneURL(secondaryStyle)

    const dSpell = getSummonerSpellURL(player.summoner1Id) || 'x'
    const fSpell = getSummonerSpellURL(player.summoner2Id) || 'x'

    return (
        <>
                <div className='flex 1/6'>
                    {/* Summoner Spells */}
                    <div className="flex flex-col justify-center gap-1 w-max">
                        <span className="flex h-30 rounded-lg overflow-hidden">
                            <img className="object-cover" src={dSpell} alt=""></img>
                        </span>
                        <span className="flex h-30 rounded-lg overflow-hidden">
                            <img className="object-cover" src={fSpell} alt=""></img>
                        </span>
                    </div>

                    {/* Runes */}
                    <div className="flex flex-col justify-center pl-1 w-max">
                        <span className="flex h-20 rounded-lg overflow-hidden">
                            <img className="object-cover" src={rune1} alt=""></img>
                        </span>
                        <span className="flex h-20 rounded-lg overflow-hidden">
                            <img className="object-cover" src={rune2} alt=""></img>
                        </span>
                    </div>
                </div>
        </>
    )
}


function getSummonerSpellURL(summonerSpellID: number): string {
    return `../images/spell/summoner${summonerSpellID}.png`
}

function getRuneURL(style: number): string {
    let imageName = ""

    switch(style) {
        case 8100:
            imageName = '7200_domination'
            break;
        case 8300:
            imageName = '7203_whimsy'
            break;
        case 8000:
            imageName = '7201_precision'
            break;
        case 8400:
            imageName = '7204_resolve'
            break;
        case 8200:
            imageName = '7202_sorcery'
            break;
        default:
            break;
    }
    return `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/perk-images/styles/${imageName}.png`
}