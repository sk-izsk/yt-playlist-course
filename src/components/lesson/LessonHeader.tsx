"use client"

import { CheckOutlined } from "@ant-design/icons"
import { Button } from "antd"
import type { useToggleComplete } from "@/client/hooks/useLesson"
import { useSession } from "@/client/hooks/useSession"
import { humanDuration, watchUrl } from "@/shared/format"
import type { LessonDetail } from "@/shared/types"
import { TokenChip } from "../common/TokenChip"
import styles from "./lesson.module.css"

interface Props {
  lesson: LessonDetail
  toggle: ReturnType<typeof useToggleComplete>
}

export const LessonHeader = ({ lesson: l, toggle }: Props) => {
  const { canEdit } = useSession() // progress is the owner's; visitors just watch
  return (
    <div className={styles.header}>
      <div className={styles.titleRow}>
        <span className={styles.position}>Lesson {l.position}</span>
        <span className="mono">{humanDuration(l.durationSec)}</span>
        {l.kind === "light" && <span className={styles.light}>Light lesson, optional</span>}
      </div>
      <h1 className={styles.title}>{l.title}</h1>

      <div className={styles.actions}>
        {canEdit && (
          <Button
            type={l.completed ? "default" : "primary"}
            icon={l.completed ? <CheckOutlined /> : undefined}
            loading={toggle.isPending}
            onClick={() => toggle.mutate(!l.completed)}
          >
            {l.completed ? "Finished, undo" : "Mark complete"}
          </Button>
        )}
        <Button href={watchUrl(l.videoId, l.startSec ?? 0)} target="_blank" rel="noreferrer">
          Open on YouTube
        </Button>
        <TokenChip token={l.token} />
      </div>
    </div>
  )
}
