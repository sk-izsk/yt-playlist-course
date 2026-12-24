import { getTableColumns, sql } from "drizzle-orm"
import { schema } from "../db/client"
import type { LessonRow } from "@/shared/types"

const { summary, ...columns } = getTableColumns(schema.lessons)
/** Every lesson column except the notes text, which adds up to hundreds of KB per course; lists only need `hasNotes`. */
export const lessonColumns = { ...columns, hasNotes: sql<boolean>`${summary} is not null` }

type LessonRecord = Omit<typeof schema.lessons.$inferSelect, "summary"> & { hasNotes: boolean }

export const toLessonRow = (l: LessonRecord): LessonRow => {
  return {
    token: l.token,
    position: l.position,
    title: l.title,
    videoId: l.videoId,
    durationSec: l.durationSec,
    completed: l.completedAt != null,
    hasNotes: l.hasNotes,
    kind: l.kind,
    isNew: l.isNew,
    transcriptStatus: l.transcriptStatus,
  }
}
