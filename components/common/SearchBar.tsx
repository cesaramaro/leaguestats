import SearchIcon from '../../public/icons/SearchIcon.svg'
import Router from 'next/router'
import Card from './card'
import type { FormEvent } from 'react'

/**==============================================
 * *                   INFO
 * Reusable component for searchbar form.  
 * Contained within a form and of fixed w-640 width
 * Should Follow .card color can change
 *=============================================**/
const redirectToSummoner = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = event.currentTarget.elements.namedItem('summoner') as HTMLInputElement
    Router.push(`/region/${encodeURIComponent(input.value)}`)
}

export default function SearchBar(props: { color?: string }) {
    return (
        <form onSubmit={redirectToSummoner} className="flex font-Inter text-2xl justify-center">

            <Card className="flex flex-row place-items-center w-full h-80 gap-6" color={props.color}>
                <input className="focus-visible:outline-hidden w-5/6 bg-transparent font-semibold placeholder:font-normal placeholder:text-white placeholder:opacity-50" id="summoner" name="summoner" type={"text"} placeholder="Search for Summoner..." required></input>
                <select className="focus-visible:outline-hidden bg-transparent font-semibold">
                    <option value={'na'}>NA</option>
                    <option value={'na'}>NA</option>
                    <option value={'na'}>NA</option>
                </select>
                <button className='h-6' type="submit" name='search'>
                    <SearchIcon height='100%' />
                </button>
            </Card>
        </form>
    )
}


