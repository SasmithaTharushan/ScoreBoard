import { useEffect, useMemo, useState } from 'react'
import { subscribeMatches } from '../lib/store'
import { formatOvers, type Match } from '../lib/cricket'
import { playerStats } from '../lib/playerStats'

const rate = (a: number, b: number, per = 1) => (b ? ((a / b) * per).toFixed(2) : '–')

export default function Players() {
  const [matches, setMatches] = useState<Match[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [view, setView] = useState<'batting' | 'bowling'>('batting')

  useEffect(() => subscribeMatches(setMatches, (e) => setError(e.message)), [])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return playerStats(matches ?? [])
      .filter((p) => (view === 'batting' ? p.ballsFaced > 0 || p.outs > 0 : p.ballsBowled > 0 || p.runsConceded > 0))
      .filter((p) => !q || `${p.name} ${p.team}`.toLowerCase().includes(q))
      .sort((a, b) => (view === 'batting' ? b.runs - a.runs : b.wickets - a.wickets || a.runsConceded - b.runsConceded))
  }, [matches, search, view])

  const heads =
    view === 'batting'
      ? ['Matches', 'Runs', 'Best', 'Average', 'Strike rate']
      : ['Matches', 'Overs', 'Runs', 'Wickets', 'Economy']

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Player stats</h1>
      <p className="text-sm text-slate-500">Totals from the latest matches, counted ball by ball.</p>
      <div className="flex flex-wrap gap-2">
        {(['batting', 'bowling'] as const).map((v) => (
          <button
            key={v}
            onClick={() => setView(v)}
            aria-pressed={view === v}
            className={view === v ? 'btn-primary capitalize' : 'btn-ghost capitalize'}
          >
            {v}
          </button>
        ))}
        <input
          type="search"
          aria-label="Search players"
          placeholder="Search players or teams"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input max-w-xs"
        />
      </div>
      {error ? (
        <p role="alert" className="card text-sm text-red-600">
          {error}
        </p>
      ) : matches === null ? (
        <p className="card animate-pulse text-sm text-slate-500">Loading matches…</p>
      ) : rows.length === 0 ? (
        <p className="card text-sm text-slate-500">
          No player figures yet. Enter player names while scoring and they appear here.
        </p>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase text-slate-500">
                <th className="py-2 pr-3">Player</th>
                {heads.map((h) => (
                  <th key={h} className="px-2 py-2 text-right">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.name + p.team} className="border-t border-slate-200 dark:border-slate-800">
                  <th scope="row" className="py-2 pr-3 text-left">
                    {p.name}
                    <span className="block text-xs font-normal text-slate-500">{p.team}</span>
                  </th>
                  {(view === 'batting'
                    ? [p.matches, p.runs, p.highScore, rate(p.runs, p.outs), rate(p.runs, p.ballsFaced, 100)]
                    : [
                        p.matches,
                        formatOvers(p.ballsBowled),
                        p.runsConceded,
                        p.wickets,
                        rate(p.runsConceded, p.ballsBowled, 6),
                      ]
                  ).map((value, i) => (
                    <td key={heads[i]} className="px-2 py-2 text-right tabular-nums">
                      {value}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
