"use client"

import { DeleteOutlined, YoutubeOutlined } from "@ant-design/icons"
import { App, Button } from "antd"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDeleteCourse } from "@/client/hooks/useCourse"
import { useSession } from "@/client/hooks/useSession"
import { humanDuration } from "@/shared/format"
import { lineFor } from "@/shared/lines"
import type { CourseSummary, LessonRow } from "@/shared/types"
import { CourseMorph } from "../common/CourseMorph"
import { LineBadge } from "../common/LineBadge"
import { RouteBar } from "../common/RouteBar"
import { TokenChip } from "../common/TokenChip"
import { SyncButton } from "./SyncButton"
import styles from "./course.module.css"

const youtubeUrl = (c: CourseSummary) =>
  c.kind === "playlist"
    ? `https://www.youtube.com/playlist?list=${c.youtubeId}`
    : `https://www.youtube.com/watch?v=${c.youtubeId}`

interface Props {
  course: CourseSummary
  /** Missing while the course loads: the header is already there, from the library's list. */
  lessons?: LessonRow[]
}

export const CourseHeader = ({ course: c, lessons }: Props) => {
  const router = useRouter()
  const del = useDeleteCourse(c.token)
  const { canEdit } = useSession()
  const { modal } = App.useApp()
  const next = lessons ? lessons.find((l) => !l.completed) : c.nextLesson

  const confirmDelete = () =>
    modal.confirm({
      title: "Delete this course?",
      content: "It moves to the trash (Settings) and can be restored for 7 days.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: () => del.mutateAsync().then(() => router.push("/")),
    })

  return (
    <header className={styles.header}>
      <CourseMorph part="badge" token={c.token}>
        <LineBadge title={c.title} size="lg" />
      </CourseMorph>
      <div className={styles.headerBody}>
        <h1 className={styles.title}>{c.title}</h1>
        <div className={styles.meta}>
          <span>{c.channel}</span>
          <span className="mono">{humanDuration(c.totalSec)}</span>
          <span>{c.lessonCount} lessons</span>
          <span>{lineFor(c.line).name} line</span>
        </div>
        <div className={styles.headerRoute}>
          <RouteBar done={c.completedCount} total={c.lessonCount} maxStops={14} />
          <span className="mono">
            {c.completedCount}/{c.lessonCount}
          </span>
        </div>
        <div className={styles.actions}>
          {next && (
            <Link href={`/lessons/${next.token}`} className={`${styles.main} press`}>
              {c.completedCount ? `Continue lesson ${next.position}` : "Start lesson 1"}
            </Link>
          )}
          {c.kind === "playlist" && <SyncButton token={c.token} />}
          <Button href={youtubeUrl(c)} target="_blank" rel="noreferrer" icon={<YoutubeOutlined />}>
            YouTube
          </Button>
          <TokenChip token={c.token} />
          {canEdit && (
            <Button type="text" danger icon={<DeleteOutlined />} aria-label="Delete course" onClick={confirmDelete} />
          )}
        </div>
      </div>
      <CourseMorph part="cover" token={c.token}>
        <div className={styles.cover}>
          <img src={c.thumbnail} alt="" />
        </div>
      </CourseMorph>
    </header>
  )
}
