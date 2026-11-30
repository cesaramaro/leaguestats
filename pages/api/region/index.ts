import type { NextApiRequest, NextApiResponse } from 'next'

export default function handler(req: NextApiRequest, res: NextApiResponse) {
    const { summoner } = req.query
    res.end(`Summoner: ${summoner}`)
  }