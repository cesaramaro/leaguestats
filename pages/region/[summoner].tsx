import SummonerCard from '../../components/summoner/SummonerCard'
import useSWR from 'swr'
import { useRouter } from 'next/router'
import NavBarWSearch from "../../components/common/NavBarWSearch"
import Color from "../../components/common/DominantColor";
import { BackgroundSummoner } from "../../components/common/BackgroundLayer";
import Loading from '../../components/common/Loading'
import { shiftColor } from '../../lib/shiftColor'
import Matches from '../../components/match/Matches'
import type { SummonerProfile } from '../../lib/riot/types'

const fetcher = (url: string) => fetch(url).then((res) => res.json());

export default function Summoner() {

  const router = useRouter()
  const { summoner } = router.query
  const region = 'region'
  const { data, error } = useSWR<SummonerProfile | null>(summoner ? `/api/region/${summoner}` : null, fetcher)

  if (error || data === null) return <div><Loading error={true} /></div>
  if (!data) return <div><Loading /></div>

  const userName = String(data.summoner.name);
  const highestMasteryID = data.mastery[0]?.championId ?? 0
  const imageSrc = `https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/champion-splashes/uncentered/${highestMasteryID}/${highestMasteryID}000.jpg`

  return (

    // * asks for background image and calculates dominant color in hex format
    // * page html becomes children of Color for efficiency and only calculating color once
    // * color is passed on to components with data variable and giving them the prop 'color'

    <Color src={imageSrc}>
      {({ data, loading, error }) => (
        <BackgroundSummoner color={shiftColor(data)} imageSrc={imageSrc}>

          <div className="w-1072 m-auto overflow-hidden">
            <div className='fixed'>
              <NavBarWSearch color={shiftColor(data)} />
              <div className='pl-6'>
                <SummonerCard region={region} user={userName} color={shiftColor(data)} />
              </div>
            </div>
          </div>

          <div className='flex justify-end w-1080 h-screen m-auto pt-32'>
            <div className="overflow-y-auto" >
              <div className='mr-5'>
                <Matches user={userName} color={shiftColor(data)} />
              </div>
            </div>
          </div>

        </BackgroundSummoner>
      )}
    </Color>
  );
}