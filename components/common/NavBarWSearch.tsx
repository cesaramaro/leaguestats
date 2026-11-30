
import SearchBar from './SearchBar'
import GitHub from '../../public/icons/GithubIcon.svg'
import HomeIcon from '../../public/icons/HomeIcon.svg'
import InfoIcon from '../../public/icons/InfoIcon.svg'
import Card from './card'
import Link from 'next/link'

/**==============================================
 * *                   INFO
 * Reusable component for navagation on narrower screen 
 * Stays fixed to the top
 * Contained withing a Header as big as screen
 * Should Follow .card color can change
 *=============================================**/


function IconNavBar(props: { color?: string }) {

    return (
        <Card className="flex font-Inter font-black text-2xl h-80 justify-between" color={props.color}>
            < p className="text-white text-center" > nt. </p >
            <Link href="/" className=' text-white'>

                <HomeIcon height='2rem' />

            </Link>
            <Link href="/about" className=' text-white'>

                <InfoIcon height='2rem' />

            </Link>
            <Link href="https://github.com/cesaramaro/leaguestats" className="text-white">

                <GitHub height='2rem' />

            </Link>
        </Card>
    );
}


export default function NavBarWSearch(props: { color?: string }) {

    return (
        <nav className='flex place-content-center py-6 gap-6 w-1072 z-10'>
            <div className="w-300" >
                <IconNavBar color={props.color} />
            </div >
            <div className='w-700'>
                <SearchBar color={props.color} />
            </div>
        </nav>
    )
}