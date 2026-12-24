import Link from "next/link"
import { usePlayerClock } from "@/client/hooks/usePlayerClock"
import type { useYouTubePlayer } from "@/client/hooks/useYouTubePlayer"
import type { LessonDetail } from "@/shared/types"
import styles from "./dock.module.css"

export type MiniPlayer = Pick<ReturnType<typeof useYouTubePlayer>, "clock" | "togglePlay">

interface Props {
  lesson: LessonDetail
  player: MiniPlayer
  onClose: () => void
}

/** Under the corner video: back to the lesson, pause, close. */
export const MiniBar = ({ lesson, player, onClose }: Props) => {
  const clock = usePlayerClock(player.clock)
  return (
    <div className={styles.bar} role="group" aria-label="Playing now">
      <Link href={`/lessons/${lesson.token}`} title={lesson.title}>
        {lesson.title}
      </Link>
      <button type="button" onClick={player.togglePlay}>
        {clock?.playing ? "Pause" : "Play"}
      </button>
      <button type="button" onClick={onClose}>
        Close
      </button>
    </div>
  )
}
