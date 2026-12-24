import { CheckOutlined, LoadingOutlined } from "@ant-design/icons"
import Link from "next/link"
import { serverFetchesTranscripts } from "@/client/lib/transcripts"
import { humanDuration, thumbUrl } from "@/shared/format"
import type { LessonRow as Lesson } from "@/shared/types"
import styles from "./lesson-row.module.css"

const Status = ({ lesson: l }: { lesson: Lesson }) => {
  if (l.transcriptStatus === "pending") {
    return serverFetchesTranscripts ? (
      <span>
        <LoadingOutlined /> Fetching transcript
      </span>
    ) : (
      <span>No transcript yet</span>
    )
  }
  if (l.kind === "light") {
    return <span>Light lesson, optional</span>
  }
  return l.hasNotes ? <span>Notes and quiz ready</span> : <span data-tone="warn">Needs notes</span>
}

interface Props {
  lesson: Lesson
  /** The lesson that is open now (list on the lesson page). */
  current?: boolean
  /** Text only, for the full list on the lesson page. */
  compact?: boolean
}

export const LessonRow = ({ lesson: l, current = false, compact = false }: Props) => (
  <Link
    href={`/lessons/${l.token}`}
    className={styles.row}
    data-done={l.completed}
    data-compact={compact}
    aria-current={current ? "page" : undefined}
  >
    {compact ? (
      <span className={styles.tick} role="img" aria-label={l.completed ? "Finished" : "Not finished"}>
        {l.completed && <CheckOutlined />}
      </span>
    ) : (
      <img src={thumbUrl(l.videoId)} alt="" />
    )}
    <span className={styles.body}>
      <span className={styles.title}>
        {l.title}
        {l.isNew && <span className={styles.tag}>new</span>}
      </span>
      <span className={styles.sub}>
        <span>
          Lesson {l.position}
          {l.completed && !compact && ", finished"}
        </span>
        {!compact && <Status lesson={l} />}
      </span>
    </span>
    <span className="mono">{humanDuration(l.durationSec)}</span>
  </Link>
)
