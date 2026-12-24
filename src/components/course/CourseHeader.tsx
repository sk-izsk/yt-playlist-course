"use client"

import { Button, Popconfirm } from "antd"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useDeleteCourse } from "@/client/hooks/useCourse"
import { useSession } from "@/client/hooks/useSession"
import { humanDuration } from "@/shared/format"
import type { CourseDetail } from "@/shared/types"
import { ProgressBar } from "../common/ProgressBar"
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
  const next = c.lessons.find((l) => !l.completed)

  return (
    <header className={styles.header}>
      <div>
        <h1 className={styles.title}>{c.title}</h1>
        <div className={styles.meta}>
          <span>{c.channel}</span>
          <span>{c.lessonCount} lessons</span>
          <span className="mono">{humanDuration(c.totalSec)}</span>
        </div>
        <div className={styles.headerProgress}>
          <ProgressBar done={c.completedCount} total={c.lessonCount} />
        </div>
        <div className={styles.actions}>
          {next && (
            <Link href={`/lessons/${next.token}`}>
              <Button type="primary">{c.completedCount ? `Continue lesson ${next.position}` : "Start lesson 1"}</Button>
            </Link>
          )}
          <TokenChip token={c.token} />
          {c.kind === "playlist" && <SyncButton token={c.token} />}
          <Button href={youtubeUrl(c)} target="_blank" rel="noreferrer">
            YouTube
          </Button>
          {canEdit && (
            <Popconfirm
              title="Delete this course?"
              description="It moves to the trash (Settings) and can be restored for 7 days."
              okButtonProps={{ danger: true, loading: del.isPending }}
              onConfirm={() => del.mutateAsync().then(() => router.push("/"))}
            >
              <Button type="text" danger>
                Delete
              </Button>
            </Popconfirm>
          )}
        </div>
      </div>
      <img src={c.thumbnail} alt="" className={styles.cover} />
    </header>
  )
}
