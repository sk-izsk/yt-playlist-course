"use client"

import { App, Button } from "antd"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDeleteCourse } from "@/client/hooks/useCourse"
import { useSession } from "@/client/hooks/useSession"
import { humanDuration } from "@/shared/format"
import type { CourseDetail } from "@/shared/types"
import { TokenChip } from "../common/TokenChip"
import { SyncButton } from "./SyncButton"
import styles from "./course.module.css"

const youtubeUrl = (c: CourseDetail) =>
  c.kind === "playlist"
    ? `https://www.youtube.com/playlist?list=${c.youtubeId}`
    : `https://www.youtube.com/watch?v=${c.youtubeId}`

export const CourseHeader = ({ course: c }: { course: CourseDetail }) => {
  const router = useRouter()
  const del = useDeleteCourse(c.token)
  const { canEdit } = useSession()
  const { modal } = App.useApp()
  const next = c.lessons.find((l) => !l.completed)

  const confirmDelete = () =>
    modal.confirm({
      title: "Delete this course?",
      content: "It moves to the trash (Settings) and can be restored for 7 days.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: () => del.mutateAsync().then(() => router.push("/")),
    })

  return (
    <header>
      <h1 className={styles.title}>{c.title}</h1>
      <p className={styles.meta}>
        {c.channel}. {c.lessonCount} lessons, {humanDuration(c.totalSec)}. {c.completedCount} finished.
      </p>
      <div className={styles.actions}>
        {next && (
          <Link href={`/lessons/${next.token}`} className={styles.main}>
            {c.completedCount ? `Continue lesson ${next.position}` : "Start lesson 1"}
          </Link>
        )}
        {c.kind === "playlist" && <SyncButton token={c.token} />}
        <Button href={youtubeUrl(c)} target="_blank" rel="noreferrer">
          YouTube
        </Button>
        <TokenChip token={c.token} />
        {canEdit && (
          <Button type="text" onClick={confirmDelete}>
            Delete
          </Button>
        )}
      </div>
    </header>
  )
}
