"use client"

import { PushpinFilled } from "@ant-design/icons"
import Link from "next/link"
import { courseTape } from "@/client/lib/course-tape"
import type { CourseSummary } from "@/shared/types"
import { ProgressBar } from "../../common/ProgressBar"
import { UpdateChip } from "../../common/UpdateChip"
import { Tape } from "../../tape/Tape"
import { CourseFacts } from "./CourseFacts"
import { CourseMenu } from "./CourseMenu"
import { DragHandle } from "./DragHandle"
import { SelectMark, useSelectableClick } from "./SelectMark"
import type { HandleProps } from "./SortableItem"
import styles from "./library.module.css"

/** Grid view: the course as a cassette with its YouTube thumbnail on the label. Tools sit outside the link. */
export const CourseCard = ({ course: c, handle }: { course: CourseSummary; handle: HandleProps | null }) => {
  const { selecting, selected, onClick } = useSelectableClick(c.token)

  return (
    <div className={styles.cardBox}>
      <div className={styles.card} data-selected={selected}>
        <Link href={`/courses/${c.token}`} className={styles.cardLink} onClick={onClick} draggable={false}>
          <Tape {...courseTape(c)} sceneClass={styles.cardTape} />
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
