import type { CSSProperties } from "react"

/**
 * Cassette shell colours. "Line" is the database column name (courses.line); its order is stored data, so never
 * reorder. All of them carry dark text (--dark).
 */
export const LINES = [
  { name: "Coral", hex: "#ff7452" },
  { name: "Mint", hex: "#4fd1a0" },
  { name: "Sky", hex: "#86c5ff" },
  { name: "Yellow", hex: "#ffd93b" },
  { name: "Lilac", hex: "#c9b6ff" },
  { name: "Lime", hex: "#bfe45c" },
  { name: "Pink", hex: "#ff8fbd" },
] as const

export type Line = (typeof LINES)[number]

// FNV-1a: tiny, stable across runtimes, spreads similar UUIDs well.
const hash = (s: string) => {
  let h = 0x811c9dc5
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 0x01000193)
  }
  return h >>> 0
}

/** A course's line is a stored index (courses.line), assigned once by pickLine. */
export const lineFor = (line: number): Line => LINES[((line % LINES.length) + LINES.length) % LINES.length]

/**
 * Picks a new course's line: the least-used colour, so courses don't clash until all
 * colours are taken. Prefers the colour its UUID hashes to, so the pick is stable for a
 * given library state.
 */
export const pickLine = (token: string, used: number[]): number => {
  const counts = LINES.map((_, i) => used.filter((u) => u === i).length)
  const least = Math.min(...counts)
  const preferred = hash(token) % LINES.length
  return counts[preferred] === least ? preferred : counts.indexOf(least)
}

/** Spread on a container so everything inside can use var(--route). */
export const routeStyle = (line: number) => ({ "--route": lineFor(line).hex }) as CSSProperties
