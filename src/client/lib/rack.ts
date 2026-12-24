/** Where one tape stands in the rack: px offsets, degrees, scale. */
export interface Spot {
  x: number
  y: number
  z: number
  rx: number
  ry: number
  scale: number
}

interface Rack {
  /** Width of one tape in px. */
  tape: number
  height: number
  spots: Spot[]
}

/**
 * The day rack: the held tape faces you, the others lie in a stack with their spines showing.
 * Side by side on wide screens, stack below the held tape on small ones (`small`).
 */
export const layoutRack = (width: number, count: number, held: number, small: boolean): Rack => {
  const tape = Math.min(400, width * (small ? 0.9 : 0.56))
  const scale = small ? width / tape : 0.8
  const gap = tape * 0.12 * scale * 1.1 // one tape's thickness, plus air
  const stacked = held >= 0 && held < count ? count - 1 : count
  const height = small ? tape * 0.7 + 94 + stacked * gap : 470

  let layer = 0
  const spots = Array.from({ length: count }, (_, i): Spot => {
    if (i === held) {
      return { x: small ? (width - tape) / 2 : width - tape, y: small ? 10 : 84, z: 80, rx: -10, ry: -20, scale: 1 }
    }
    const j = layer++
    // A hand-stacked pile is never straight; sine keeps the mess the same on every render.
    const slide = small ? 0 : 22 + Math.sin(j * 2.4) * 8
    return {
      x: slide - (tape - tape * scale) / 2,
      y: height - gap * (stacked - j - 0.5) - tape * 0.318 - (small ? 6 : 18),
      z: 0,
      rx: small ? -90 : -84,
      ry: small ? 0 : Math.sin(j * 5.1) * 4,
      scale,
    }
  })
  return { tape, height, spots }
}
