export const SCORE_WINDOW_PREFIX = 'scoreboard-window-'

/** True inside a window opened by the "Score window" button. */
export const isScoreWindow = () => window.name.startsWith(SCORE_WINDOW_PREFIX)
