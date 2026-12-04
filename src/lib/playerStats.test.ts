import { describe, expect, it } from 'vitest'
import { playerStats } from './playerStats'
import type { Ball, Match } from './cricket'

const ball = (over: Partial<Ball>): Ball => ({
  id: Math.random().toString(),
  innings: 1,
  runs: 0,
  extra: null,
  wicket: false,
  t: 0,
  batter: 'Kasun',
  bowler: 'Arjun',
  ...over,
})
const match = (id: string, balls: Ball[]): Match => ({
  id,
  ownerId: 'u',
  title: 't',
  venue: '',
  teamA: 'Lions',
  teamB: 'Tigers',
  battingFirst: 'A',
  oversPerInnings: 5,
  playersPerSide: 10,
  balls,
  onField: { striker: '', nonStriker: '', bowler: '' },
  closedInnings: [],
  createdAt: 0,
  updatedAt: 0,
})

describe('playerStats', () => {
  it('adds up batting and bowling across matches, ignoring case', () => {
    const rows = playerStats([
      match('1', [ball({ runs: 4 }), ball({ wicket: true, dismissal: 'bowled' })]),
      match('2', [ball({ runs: 6, batter: 'kasun' })]),
    ])
    expect(rows.find((p) => p.team === 'Lions')).toMatchObject({
      matches: 2,
      runs: 10,
      outs: 1,
      highScore: 6,
      ballsFaced: 3,
    })
    expect(rows.find((p) => p.team === 'Tigers')).toMatchObject({ wickets: 1, runsConceded: 10, ballsBowled: 3 })
  })
})
