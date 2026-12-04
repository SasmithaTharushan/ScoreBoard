import { computeState, other, teamName, type Match } from './cricket'

export interface PlayerStats {
  name: string
  team: string
  matches: number
  runs: number
  ballsFaced: number
  outs: number
  highScore: number
  wickets: number
  runsConceded: number
  ballsBowled: number
}

/** Career totals from the ball-by-ball logs. A player is a name within a team, ignoring case. */
export function playerStats(matches: Match[]): PlayerStats[] {
  const players = new Map<string, PlayerStats & { seen: Set<string> }>()
  const get = (name: string, team: string, matchId: string) => {
    const key = `${name.toLowerCase()}|${team.toLowerCase()}`
    let p = players.get(key)
    if (!p) {
      p = {
        name,
        team,
        matches: 0,
        runs: 0,
        ballsFaced: 0,
        outs: 0,
        highScore: 0,
        wickets: 0,
        runsConceded: 0,
        ballsBowled: 0,
        seen: new Set(),
      }
      players.set(key, p)
    }
    p.seen.add(matchId)
    return p
  }

  for (const m of matches) {
    for (const innings of computeState(m).innings) {
      const batting = teamName(m, innings.battingTeam)
      const bowling = teamName(m, other(innings.battingTeam))
      for (const row of innings.batting) {
        const p = get(row.batter, batting, m.id)
        p.runs += row.runs
        p.ballsFaced += row.ballsFaced
        if (row.howOut !== 'not out') p.outs++
        p.highScore = Math.max(p.highScore, row.runs)
      }
      for (const row of innings.bowling) {
        const p = get(row.bowler, bowling, m.id)
        const [overs, balls] = row.overs.split('.').map(Number)
        p.ballsBowled += overs * 6 + (balls || 0)
        p.runsConceded += row.runsConceded
        p.wickets += row.wickets
      }
    }
  }
  return [...players.values()].map(({ seen, ...p }) => ({ ...p, matches: seen.size }))
}
