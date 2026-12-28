"use client"

import Link from "next/link"
import { useMemo } from "react"
import { usePlayerClock } from "@/client/hooks/usePlayerClock"
import { keyMoments } from "@/client/lib/key-moments"
import { usePrefs } from "@/client/store/prefs"
import type { useYouTubePlayer } from "@/client/hooks/useYouTubePlayer"
import type { LessonDetail } from "@/shared/types"
import { SeekBar } from "./SeekBar"
import styles from "./deck.module.css"

interface Props {
  lesson: LessonDetail
  player: Pick<ReturnType<typeof useYouTubePlayer>, "clock" | "jump" | "skip" | "togglePlay">
  onTheater: () => void
}

/** Where you are in the video, and the main keys. */
export const PlayerKeys = ({ lesson: l, player, onTheater }: Props) => {
  const theater = usePrefs((s) => s.theater)
  const clock = usePlayerClock(player.clock)
  const total = clock?.total || l.durationSec
  const stops = useMemo(() => keyMoments(l.summary, l.startSec ?? 0, total), [l.summary, l.startSec, total])
  return (
    <div className={styles.panel}>
      <SeekBar time={clock?.time ?? 0} total={total} stops={stops} onSeek={player.jump} />
      <div className={styles.keys}>
        <NavKey token={l.prevToken} label="Previous" />
        <button type="button" aria-label="Back 10 seconds" onClick={() => player.skip(-10)}>
          −10 s
        </button>
        <button type="button" className={`${styles.playKey} press`} onClick={player.togglePlay}>
          {clock?.playing ? "Pause" : "Play"}
        </button>
        <button type="button" aria-label="Forward 10 seconds" onClick={() => player.skip(10)}>
          +10 s
        </button>
        <NavKey token={l.nextToken} label="Next" />
        <button type="button" className={styles.theater} aria-pressed={theater} onClick={onTheater}>
          {theater ? "Exit theater" : "Theater"}
        </button>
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
