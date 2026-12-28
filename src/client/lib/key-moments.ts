export interface KeyMoment {
  /** Seconds from the start of the lesson. */
  at: number
  label: string
}

const STAMP = /\[[^\]]*\]\(#t=(\d+)\)/g
const TERM = /\*\*(.+?)\*\*/

/**
 * The stops on the seek bar: timestamps in the notes that sit next to a **term**, in video order.
 * One that lands too close to the stop before it is skipped, so names never pile up.
 */
export const keyMoments = (summary: string | null, startSec: number, total: number): KeyMoment[] => {
  const found = (summary ?? "").split("\n").flatMap((line) => {
    const label = line.match(TERM)?.[1].replace(/[`:]/g, "").trim()
    const [first] = line.matchAll(STAMP) // a line about one term; its first time is where it starts
    return label && first ? [{ at: Number(first[1]) - startSec, label }] : []
  })
  const gap = total / 8
  const stops: KeyMoment[] = []
  for (const m of found.toSorted((a, b) => a.at - b.at)) {
    if (m.at >= 0 && m.at <= total && m.at - (stops.at(-1)?.at ?? -gap) >= gap) {
      stops.push(m)
    }
  }
  return stops
}
