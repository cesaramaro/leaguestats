import useSWR from 'swr'
import type { Match, Participant, SummonerProfile } from '../lib/riot/types'

const fetcher = (url: string) => fetch(url).then((res) => res.json())

export function useSummoner({ region, user }: { region: string; user?: string }) {
  const { data, error } = useSWR<SummonerProfile | null>(user ? `/api/${region}/${user}` : null, fetcher)

  return {
    summoner: data,
    isLoading: !error && data === undefined,
    isError: error as unknown,
  }
}

export function useMatches({ user }: { user?: string }) {
  const { data, error } = useSWR<string[] | null>(user ? `/api/region/${user}?matches=10` : null, fetcher)

  return {
    matches: data,
    isLoading: !error && data === undefined,
    isError: error as unknown,
  }
}

export function useMatchDetails({ user, matchID }: { user?: string; matchID?: string }) {
  const { data, error } = useSWR<Match | null>(user && matchID ? `/api/region/${user}?match=${matchID}` : null, fetcher)

  return {
    match: data,
    isLoading: !error && data === undefined,
    isError: error as unknown,
  }
}

/** Index of the searched player among a match's participants, or -1. */
export function findSummonerParticipantID(participants: Participant[], name: string): number {
  return participants.findIndex((p) => p.summonerName === name || p.riotIdGameName === name)
}
