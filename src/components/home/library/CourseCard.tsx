"use client"

import { PushpinFilled } from "@ant-design/icons"
import { Tag } from "antd"
import Link from "next/link"
import type { CSSProperties } from "react"
import { humanDuration } from "@/shared/format"
import { routeStyle } from "@/shared/lines"
import type { CourseSummary } from "@/shared/types"
import { CourseMorph } from "../../common/CourseMorph"
import { LineBadge } from "../../common/LineBadge"
import { RouteBar } from "../../common/RouteBar"
import { UpdateChip } from "../../common/UpdateChip"
import { CourseMenu } from "./CourseMenu"
import { DragHandle } from "./DragHandle"
import { SelectMark, useSelectableClick } from "./SelectMark"
import type { HandleProps } from "./SortableItem"
import { TranscriptBadge } from "./TranscriptBadge"
import styles from "./library.module.css"

/** Grid view card, painted in the course's line colour. Tools sit outside the link so they don't navigate. */
export const CourseCard = ({ course: c, handle }: { course: CourseSummary; handle: HandleProps | null }) => {
  const { selecting, selected, onClick } = useSelectableClick(c.token)

  const morph = handle ? c.token : null // no handle: the copy under your pointer while dragging
  const travelled = c.lessonCount ? c.completedCount / c.lessonCount : 0

  return (
    <div
      className={styles.card}
      data-selected={selected}
      style={{ ...routeStyle(c.line), "--at": travelled } as CSSProperties}
    >
      <Link href={`/courses/${c.token}`} className={styles.cardLink} onClick={onClick} draggable={false}>
        <CourseMorph part="cover" token={morph}>
          <div className={styles.thumb}>
            <img src={c.thumbnail} alt="" loading="lazy" draggable={false} />
            <span className={`${styles.duration} mono`}>{humanDuration(c.totalSec)}</span>
            <div className={styles.thumbBadges}>{c.newCount > 0 && <Tag color="green">{c.newCount} unseen</Tag>}</div>
          </div>
        </CourseMorph>
        <div className={styles.cardBody}>
          <div className={styles.cardMeta}>
            <CourseMorph part="badge" token={morph}>
              <LineBadge title={c.title} size="sm" />
            </CourseMorph>
            <div className={styles.cardText}>
              <h3 className={styles.cardTitle}>
                {c.pinned && <PushpinFilled className={styles.pin} aria-label="Pinned" />}
                {c.title}
              </h3>
              <span className={styles.channel}>{c.channel}</span>
              {!c.transcriptsPending && c.pendingNotes > 0 && (
                <span className={styles.channel}>
                  Notes {c.lessonCount - c.pendingNotes} of {c.lessonCount}
                </span>
              )}
            </div>
            <TranscriptBadge course={c} />
          </div>
          <div className={styles.cardFoot}>
            <RouteBar done={c.completedCount} total={c.lessonCount} />
            <span className="mono">
              {c.completedCount}/{c.lessonCount}
            </span>
          </div>
        </div>
      </Link>
      <div className={styles.cardUpdate}>
        <UpdateChip course={c} />
      </div>
      <div className={styles.tools} data-selecting={selecting}>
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
  )
}
