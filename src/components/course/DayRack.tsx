"use client"

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react"
import type { PlanDay } from "@/client/lib/plan"
import { layoutRack, type Spot } from "@/client/lib/rack"
import { humanDuration } from "@/shared/format"
import { TapeBody } from "../tape/Tape"
import { useTapeTurn } from "../tape/useTapeTurn"
import styles from "./rack.module.css"

interface Props {
  days: PlanDay[]
  /** Day index of the tape in your hand. */
  picked: number
  today: number
  side: number
  onPick: (day: number) => void
  onSide: (side: number) => void
  /** Buttons under the held tape. */
  children: ReactNode
}

const useRackSize = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState<{ width: number; small: boolean } | null>(null)
  useEffect(() => {
    // 900px is where the stage stops being two columns (rack.module.css).
    const watch = new ResizeObserver(([e]) => setSize({ width: e.contentRect.width, small: window.innerWidth <= 900 }))
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])
  return { ref, size }
}

interface DayTapeProps extends Pick<Props, "today" | "side" | "onSide"> {
  day: PlanDay
  spot: Spot
  width: number
  held: boolean
  onPick: () => void
}

const DayTape = ({ day, spot, width, held, today, side, onSide, onPick }: DayTapeProps) => {
  const turn = useTapeTurn({ rest: [spot.rx, spot.ry], side: held ? side : 0, onSide, enabled: held })
  const name = `Day ${day.index + 1}`
  const time = humanDuration(day.totalSec)
  const ready = day.lessons.every((l) => l.hasNotes)
  return (
    <button
      type="button"
      className={styles.slot}
      data-held={held}
      aria-pressed={held}
      aria-label={`${name}, ${time}${day.done ? ", finished" : ""}`}
      style={{ transform: `translate3d(${spot.x}px, ${spot.y}px, ${spot.z}px)` }}
      onClick={onPick}
    >
      <TapeBody
        twoSided
        line={day.index}
        label={ready ? name : ""}
        spine={`${day.done ? "✓ " : ""}${name}${day.index === today ? ", today" : ""}`}
        right={time}
        note={ready ? "Notes and quizzes ready" : "Needs notes"}
        progress={day.lessons.filter((l) => l.completed).length / day.lessons.length}
        {...turn}
        style={{ "--w": `${width}px`, "--s": spot.scale, ...turn.style } as CSSProperties}
      />
    </button>
  )
}

/** One week of day tapes: a pile you pick from, and the picked tape in front, which you can turn over. */
export const DayRack = ({ days, picked, today, side, onPick, onSide, children }: Props) => {
  const { ref, size } = useRackSize()
  // All seven start in the pile, then today's tape comes out.
  const [dealt, setDealt] = useState(false)
  useEffect(() => {
    const id = setTimeout(() => setDealt(true), 80)
    return () => clearTimeout(id)
  }, [])

  const held = dealt ? days.findIndex((d) => d.index === picked) : -1
  const rack = size && layoutRack(size.width, days.length, held, size.small)
  return (
    <div ref={ref} className={styles.rack} style={{ height: rack?.height }}>
      {rack &&
        days.map((d, i) => (
          <DayTape
            key={d.index}
            day={d}
            spot={rack.spots[i]}
            width={rack.tape}
            held={i === held}
            today={today}
            side={side}
            onSide={onSide}
            onPick={() => onPick(d.index)}
          />
        ))}
      {rack && (
        <div className={styles.under} style={size.small ? { top: rack.tape * 0.7 } : { bottom: 0, width: rack.tape }}>
          {children}
        </div>
      )}
    </div>
  )
}
