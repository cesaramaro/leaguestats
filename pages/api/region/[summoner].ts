import type { NextApiRequest, NextApiResponse } from 'next'
import type { ChampionMastery, LeagueEntry, Match, Summoner, SummonerProfile } from '../../../lib/riot/types'

const apiKey = process.env.RIOT_API_KEY

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { summoner, matches, match } = req.query
  const summonerName = String(summoner);
  
  if (summoner && !match && !matches) {
    try {
      const response = await getSummonerData(summonerName);
      res.status(200).json(response);
    }
    catch (error) {
      res.json(error);
      res.status(405).end();
    }
  }
  
  if (match && !matches) {
    try {
      const response = await getMatchDetails(String(match));
      res.status(200).json(response);
    }

    catch (error) {
      res.json(error);
      res.status(405).end();
    }
  }

  if (matches && !match) {
    try {
      const response = await getMatches(summonerName);
      res.status(200).json(response);
    }

    catch (error) {
      res.json(error);
      res.status(405).end();
    }
  }
}

async function getSummonerData(summoner: string): Promise<SummonerProfile | null> {
  try {
    const getSummoner = `https://na1.api.riotgames.com/lol/summoner/v4/summoners/by-name/${summoner}?api_key=${apiKey}` 
    const response = await fetch(getSummoner);
    const data: Summoner = await response.json()
    const matchesList = await getMatches(summoner)
    const masteries = await getSummonerMastery(String(data.id))
    const rankedList = await getSummonerRanked(String(data.id))


    const toReturn: SummonerProfile = {
      summoner: data,
      mastery: masteries,
      ranked: rankedList,
      matches: matchesList
    }
    return toReturn;
  }
  catch (error) {
    return null;
  }
}

async function getSummonerMastery(summonerID: string): Promise<ChampionMastery[]> {
  const getMastery = `https://na1.api.riotgames.com/lol/champion-mastery/v4/champion-masteries/by-summoner/${summonerID}?api_key=${apiKey}`
  const response = await fetch(getMastery);
  const data = await response.json()

  return data;
}

async function getSummonerRanked(summonerID: string): Promise<LeagueEntry[]> {
  const getRanked = `https://na1.api.riotgames.com/lol/league/v4/entries/by-summoner/${summonerID}?api_key=${apiKey}`
  const response = await fetch(getRanked);
  const data = await response.json()

  return data;
}

async function getPUUID(summoner: string): Promise<string> {
  const getPUUID = `https://na1.api.riotgames.com/lol/summoner/v4/summoners/by-name/${summoner}?api_key=${apiKey}`
  const response = await fetch(getPUUID);
  const data = await response.json()

  return (data.puuid).toString();
}

async function getMatches(summoner: string): Promise<string[]> {
  const summonerPUUID = await getPUUID(summoner)
  const getMatches = `https://americas.api.riotgames.com/lol/match/v5/matches/by-puuid/${summonerPUUID}/ids?start=0&count=10&api_key=${apiKey}`
  const response = await fetch(getMatches);
  const data = await response.json()

  return data;
}

async function getMatchDetails(matchID: string): Promise<Match> {
  const getMatch = `https://americas.api.riotgames.com/lol/match/v5/matches/${matchID}?api_key=${apiKey}`
  const response = await fetch(getMatch);
  const data = await response.json()

  return data;
}