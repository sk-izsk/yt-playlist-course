import type { CSSProperties } from "react"

/**
 * Course colours. "Line" is the database column name (courses.line); its order is stored data, so never reorder.
 * All of them carry white text (lines.check.ts measures it).
 */
export const LINES = [
  { name: "Brick", hex: "#c93a1e" },
  { name: "Teal", hex: "#00776a" },
  { name: "Blue", hex: "#1464c8" },
  { name: "Indigo", hex: "#4b32e6" },
  { name: "Purple", hex: "#8a35c4" },
  { name: "Green", hex: "#3f7a12" },
  { name: "Berry", hex: "#b01e6a" },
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

/** Spread on a container: --route fills with white text on it, --route-text is the colour as text on paper. */
export const routeStyle = (line: number) => {
  const { hex } = lineFor(line)
  return {
    "--route": hex,
    "--route-text": `light-dark(${hex}, color-mix(in srgb, ${hex} 45%, #fff))`,
  } as CSSProperties
}
