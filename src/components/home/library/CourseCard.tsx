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

/** Grid view: the YouTube thumbnail, what the course is and how far you are. Tools sit outside the link. */
export const CourseCard = ({ course: c, handle }: { course: CourseSummary; handle: HandleProps | null }) => {
  const { selecting, selected, onClick } = useSelectableClick(c.token)

  return (
    <div className={styles.cardBox} style={routeStyle(c.line)}>
      <div className={styles.card} data-selected={selected}>
        <Link href={`/courses/${c.token}`} className={styles.cardLink} onClick={onClick} draggable={false}>
          <img src={c.thumbnail} alt="" className={styles.cover} draggable={false} />
          <div className={styles.cardBody}>
            <h3 className={styles.cardTitle}>
              {c.pinned && <PushpinFilled className={styles.pin} aria-label="Pinned" />}
              {c.title}
            </h3>
            <CourseFacts course={c} />
            <div className={styles.cardFoot}>
              <ProgressBar done={c.completedCount} total={c.lessonCount} />
            </div>
          </div>
        </Link>
        <div className={styles.cardUpdate}>
          <UpdateChip course={c} />
        </div>
        <div className={styles.tools}>
          {selecting ? (
            <SelectMark token={c.token} />
          ) : (
            <>
              <DragHandle handle={handle} />
              <CourseMenu course={c} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}
