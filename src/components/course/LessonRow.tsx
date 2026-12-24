import { CheckOutlined, LoadingOutlined } from "@ant-design/icons"
import Link from "next/link"
import { humanDuration } from "@/shared/format"
import type { LessonRow as Lesson } from "@/shared/types"
import styles from "./lesson-row.module.css"

const Status = ({ lesson: l, quiz }: { lesson: Lesson; quiz?: boolean }) => {
  if (l.transcriptStatus === "pending") {
    return (
      <span>
        <LoadingOutlined /> Fetching transcript
      </span>
    )
  }
  if (l.kind === "light") {
    return <span>{quiz ? "No quiz, light lesson" : "Light lesson, optional"}</span>
  }
  return l.hasNotes ? (
    <span>{quiz ? "Practice and quiz ready" : "Notes and quiz"}</span>
  ) : (
    <span data-tone="warn">Needs notes</span>
  )
}

interface Props {
  lesson: Lesson
  /** Where you are in the course. */
  next?: boolean
  /** The lesson that is open now (sidebar on the lesson page). */
  current?: boolean
  /** Opens the lesson on its quiz. */
  quiz?: boolean
  compact?: boolean
}

export const LessonRow = ({ lesson: l, next = false, current = false, quiz, compact }: Props) => (
  <Link
    href={`/lessons/${l.token}${quiz ? "?tab=quiz" : ""}`}
    className={styles.row}
    data-done={l.completed}
    data-next={next}
    aria-current={current ? "page" : undefined}
  >
    <span className={styles.tick} role="img" aria-label={l.completed ? "Finished" : next ? "Next" : "Not finished"}>
      {l.completed && <CheckOutlined />}
    </span>
    <span className={styles.body}>
      <span className={styles.title}>
        {l.title}
        {l.isNew && <span className={styles.tag}>new</span>}
      </span>
      <span className={styles.sub}>
        <span>Lesson {l.position}</span>
        {!compact && <Status lesson={l} quiz={quiz} />}
        <span className="mono">{humanDuration(l.durationSec)}</span>
      </span>
    </span>
  </Link>
)
