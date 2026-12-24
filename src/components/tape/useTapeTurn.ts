import { useCallback, useLayoutEffect, useRef, type PointerEvent } from "react"

interface Options {
  /** Angle it settles at, [tilt, turn] in degrees. */
  rest: readonly [number, number]
  /** 0 = side A faces you, 1 = side B. */
  side?: number
  onSide?: (side: number) => void
  /** Off while the tape lies in a stack. */
  enabled?: boolean
}

const parity = (n: number) => Math.abs(n % 2)

/** Turn a tape by dragging it; let go and it settles on the nearest side. Buttons do the same through `side`. */
export const useTapeTurn = ({ rest: [tilt, turn], side = 0, onSide, enabled = true }: Options) => {
  const ref = useRef<HTMLSpanElement>(null)
  const halfTurns = useRef(0)
  const drag = useRef<{ x: number; y: number; rx: number; ry: number; speed: number; moved: number } | null>(null)

  const paint = useCallback((rx: number, ry: number) => {
    ref.current?.style.setProperty("--rx", `${rx}deg`)
    ref.current?.style.setProperty("--ry", `${ry}deg`)
  }, [])

  useLayoutEffect(() => {
    if (parity(halfTurns.current) !== side) {
      halfTurns.current += 1
    }
    paint(tilt, halfTurns.current * 180 + turn)
  }, [side, tilt, turn, paint])

  const onPointerDown = (e: PointerEvent) => {
    const ry = halfTurns.current * 180 + turn
    drag.current = { x: e.clientX, y: e.clientY, rx: tilt, ry, speed: 0, moved: 0 }
  }
  const onPointerMove = (e: PointerEvent) => {
    const d = drag.current
    if (!d) {
      return
    }
    const dx = e.clientX - d.x
    const dy = e.clientY - d.y
    d.moved += Math.abs(dx) + Math.abs(dy)
    if (d.moved < 5) {
      return // still a click
    }
    if (!ref.current!.hasPointerCapture(e.pointerId)) {
      ref.current!.setPointerCapture(e.pointerId)
      ref.current!.dataset.held = ""
    }
    Object.assign(d, { x: e.clientX, y: e.clientY, speed: dx, ry: d.ry + dx * 0.6 })
    d.rx = Math.max(-45, Math.min(35, d.rx - dy * 0.3))
    paint(d.rx, d.ry)
  }
  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || d.moved < 5) {
      return
    }
    delete ref.current!.dataset.held
    halfTurns.current = Math.round((d.ry - turn + d.speed * 7) / 180) // a quick flick carries it over
    paint(tilt, halfTurns.current * 180 + turn)
    if (parity(halfTurns.current) !== side) {
      onSide?.(1 - side)
    }
  }

  const handlers = { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: onPointerUp }
  return {
    ref,
    ...(enabled && handlers),
    style: enabled ? ({ cursor: "grab", touchAction: "pan-y" } as const) : undefined,
  }
}
