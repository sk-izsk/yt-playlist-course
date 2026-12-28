import { CheckOutlined } from "@ant-design/icons"
import Link from "next/link"
import { humanDuration } from "@/shared/format"
import type { LessonRow as Lesson } from "@/shared/types"
import styles from "./lesson-row.module.css"

interface Props {
  lesson: Lesson
  /** The lesson that is open now. */
  current: boolean
}

/** One line in the full lesson list on the lesson page. */
export const LessonRow = ({ lesson: l, current }: Props) => (
  <Link
    href={`/lessons/${l.token}`}
    className={styles.row}
    data-done={l.completed}
    aria-current={current ? "page" : undefined}
  >
    <span className={styles.tick} role="img" aria-label={l.completed ? "Finished" : "Not finished"}>
      {l.completed && <CheckOutlined />}
    </span>
    <span className={styles.body}>
      <span className={styles.title}>
        {l.title}
        {l.isNew && <span className={styles.tag}>new</span>}
      </span>
      <span className={styles.sub}>Lesson {l.position}</span>
    </span>
    <span className="mono">{humanDuration(l.durationSec)}</span>
  </Link>
)
