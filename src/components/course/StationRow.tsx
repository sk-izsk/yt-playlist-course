"use client"

import { CheckOutlined, LoadingOutlined, PlayCircleOutlined } from "@ant-design/icons"
import Link from "next/link"
import { useToggleComplete } from "@/client/hooks/useLesson"
import { useDbSource } from "@/client/hooks/useDbSource"
import { useSession } from "@/client/hooks/useSession"
import { serverFetchesTranscripts } from "@/client/lib/transcripts"
import { displayId, humanDuration } from "@/shared/format"
import type { LessonRow } from "@/shared/types"
import styles from "./stations.module.css"

const status = (l: LessonRow) => {
  if (l.transcriptStatus === "pending") {
    return { tone: "muted", text: serverFetchesTranscripts ? "Fetching transcript" : "No transcript yet" }
  }
  if (l.kind === "light") {
    return { tone: "muted", text: "Light notes" }
  }
  return l.hasNotes ? { tone: "ok", text: "Notes and quiz" } : { tone: "warn", text: "Needs notes" }
}

interface Props {
  lesson: LessonRow
  courseToken: string
  /** Where you are: the first unfinished lesson of the course. */
  next: boolean
  onToggle: () => void
}

/** One station on the course line. The stop itself ticks the lesson off; the rest of the row opens it. */
export const StationRow = ({ lesson: l, courseToken, next, onToggle }: Props) => {
  const { canEdit } = useSession()
  const { source } = useDbSource()
  const toggle = useToggleComplete(l.token, courseToken)
  const done = l.completed
  const { tone, text } = status(l)

  return (
    <div className={styles.row} data-done={done} data-next={next} data-kind={l.kind}>
      <button
        type="button"
        className={styles.stop}
        aria-pressed={done}
        aria-label={`Lesson ${l.position} finished`}
        disabled={!canEdit || source !== "live"}
        onClick={() => {
          onToggle()
          toggle.mutate(!done)
        }}
      >
        {done && <CheckOutlined />}
      </button>
      <Link href={`/lessons/${l.token}`} className={styles.link} aria-current={next ? "step" : undefined}>
        <span className={styles.body}>
          <span className={styles.title}>
            {l.title}
            {l.isNew && (
              <span className={styles.tag} data-tone="new">
                new
              </span>
            )}
            {l.kind === "light" && <span className={styles.tag}>optional</span>}
          </span>
          <span className={styles.sub}>
            <span>Lesson {l.position}</span>
            <span className="mono">{displayId(l.token)}</span>
          </span>
        </span>
        <span className={styles.status} data-tone={tone}>
          {text === "Fetching transcript" && <LoadingOutlined />} {text}
        </span>
        <span className={`${styles.duration} mono`}>{humanDuration(l.durationSec)}</span>
        <PlayCircleOutlined className={styles.play} />
      </Link>
    </div>
  )
}
