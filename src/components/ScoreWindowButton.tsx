import { SCORE_WINDOW_PREFIX } from '../lib/scoreWindow'

/** Opens the live scores in their own window, so they can sit on a second screen while scoring continues. */
export default function ScoreWindowButton({ matchId }: { matchId: string }) {
  const open = () => {
    const url = `/match/${matchId}/tv`
    // Reusing the name brings the existing window forward instead of opening another.
    const win = window.open(url, SCORE_WINDOW_PREFIX + matchId, 'popup,width=1000,height=700')
    if (win) win.focus()
    else window.location.assign(url)
  }
  return (
    <button type="button" onClick={open} className="btn-ghost" title="Show the live scores in a separate window">
      🪟 Score window
    </button>
  )
}
