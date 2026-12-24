"use client"

import Link from "next/link"
import { usePlayerClock } from "@/client/hooks/usePlayerClock"
import type { useYouTubePlayer } from "@/client/hooks/useYouTubePlayer"
import type { LessonDetail } from "@/shared/types"
import { TurnableTape } from "../tape/TurnableTape"
import { SeekBar } from "./SeekBar"
import styles from "./deck.module.css"

interface Props {
  lesson: LessonDetail
  /** Which day of the plan the lesson belongs to; undefined while the course loads. */
  day?: number
  player: Pick<ReturnType<typeof useYouTubePlayer>, "clock" | "jump" | "skip" | "togglePlay">
  side: number
  onSide: (side: number) => void
}

const REST = [12, -14] as const

/** The tape in its deck and the big keys. Its reels follow the video: they turn, fill up and rewind with it. */
export const TapeDeck = ({ lesson: l, day, player, side, onSide }: Props) => {
  const { clock, rewinding } = usePlayerClock(player.clock)
  const total = clock?.total || l.durationSec
  const time = clock?.time ?? 0
  const name = day === undefined ? `Lesson ${l.position}` : `Day ${day + 1}`

  return (
    <div className={styles.bay}>
      <div className={styles.slot}>
        <TurnableTape
          sceneClass={styles.slotTape}
          spinning={rewinding ? "back" : clock?.playing}
          line={day ?? l.course.line}
          label={l.summary ? name : ""}
          spine={name}
          right={`Lesson ${l.position}`}
          note={l.summary ? "Notes and quiz ready" : "Needs notes"}
          progress={Math.min(1, time / total)}
          rest={REST}
          side={side}
          onSide={onSide}
        />
      </div>
      <div className={styles.panel}>
        <SeekBar time={time} total={total} onSeek={player.jump} />
        <div className={styles.keys}>
          <NavKey token={l.prevToken} label="Previous" />
          <button type="button" aria-label="Back 10 seconds" onClick={() => player.skip(-10)}>
            −10 s
          </button>
          <button type="button" className={styles.playKey} onClick={player.togglePlay}>
            {clock?.playing ? "Pause" : "Play"}
          </button>
          <button type="button" aria-label="Forward 10 seconds" onClick={() => player.skip(10)}>
            +10 s
          </button>
          <NavKey token={l.nextToken} label="Next" />
        </div>
      </div>
    </div>
  )
}

const NavKey = ({ token, label }: { token: string | null; label: string }) =>
  token ? (
    <Link href={`/lessons/${token}`}>{label}</Link>
  ) : (
    <button type="button" disabled>
      {label}
    </button>
  )
