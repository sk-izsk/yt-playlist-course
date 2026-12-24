"use client"

import { PushpinFilled } from "@ant-design/icons"
import Link from "next/link"
import { routeStyle } from "@/shared/lines"
import type { CourseSummary } from "@/shared/types"
import { ProgressBar } from "../../common/ProgressBar"
import { UpdateChip } from "../../common/UpdateChip"
import { CourseFacts } from "./CourseFacts"
import { CourseMenu } from "./CourseMenu"
import { DragHandle } from "./DragHandle"
import { SelectMark, useSelectableClick } from "./SelectMark"
import type { HandleProps } from "./SortableItem"
import styles from "./library.module.css"

/** Compact list view row: handle, thumbnail, title and progress, menu. */
export const CourseListRow = ({ course: c, handle }: { course: CourseSummary; handle: HandleProps | null }) => {
  const { selecting, selected, onClick } = useSelectableClick(c.token)

  return (
    <div className={styles.row} data-selected={selected} style={routeStyle(c.line)}>
      {selecting ? <SelectMark token={c.token} /> : <DragHandle handle={handle} />}
      <Link href={`/courses/${c.token}`} className={styles.rowLink} onClick={onClick} draggable={false}>
        <img src={c.thumbnail} alt="" className={styles.rowCover} draggable={false} />
        <div className={styles.rowBody}>
          <span className={styles.rowTitle}>
            {c.pinned && <PushpinFilled className={styles.pin} aria-label="Pinned" />}
            {c.title}
          </span>
          <CourseFacts course={c} />
        </div>
        <div className={styles.rowProgress}>
          <ProgressBar done={c.completedCount} total={c.lessonCount} />
        </div>
      </Link>
      <UpdateChip course={c} />
      {!selecting && <CourseMenu course={c} />}
    </div>
  )
}
