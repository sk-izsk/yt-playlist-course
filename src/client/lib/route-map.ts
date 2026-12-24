/** Rows shown before you ask for the whole route: a long course would push today's lessons off the screen. */
const ROWS = 4

export interface RouteLayout {
  /** Days on the map: from `first` up to, not including, `end`. */
  first: number
  end: number
  /** Centre of each day's stop, and how far along the path it is, in px. */
  stops: { x: number; y: number; at: number }[]
  /** SVG path through all stops. */
  path: string
  height: number
}

/** A course as a road that snakes down the page: left to right, a half-circle turn, then right to left. */
export const layoutRoute = (count: number, width: number, today: number, whole: boolean): RouteLayout => {
  const small = width < 600
  const row = small ? 62 : 78
  const turn = row / 2
  const perRow = Math.max(4, Math.floor(width / (small ? 48 : 74)))
  const left = turn + 6
  const step = (width - left * 2) / (perRow - 1)

  const rows = Math.ceil(count / perRow)
  const firstRow = whole ? 0 : Math.max(0, Math.min(Math.floor(today / perRow) - 1, rows - ROWS))
  const first = firstRow * perRow
  const end = whole ? count : Math.min(count, (firstRow + ROWS) * perRow)

  let path = ""
  let at = 0
  const stops = Array.from({ length: end - first }, (_, i) => {
    const r = Math.floor(i / perRow)
    const k = i % perRow
    const x = left + (r % 2 ? perRow - 1 - k : k) * step
    const y = 60 + r * row
    if (!i) {
      path = `M${x} ${y}l0.01 0` // the tiny line gives a one-day course a path to stand on
    } else if (k) {
      path += `L${x} ${y}`
      at += step
    } else {
      path += `A${turn} ${turn} 0 0 ${r % 2} ${x} ${y}`
      at += Math.PI * turn
    }
    return { x, y, at }
  })
  return { first, end, stops, path, height: (stops.at(-1)?.y ?? 0) + 34 }
}
