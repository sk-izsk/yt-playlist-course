import { eq, sql } from "drizzle-orm"
import { db, first, schema } from "../db/client"
import { newId } from "../tokens"
import { nextLine, topSortOrder } from "./course-order"
import { insertLessons, lessonsOfCourse, type LessonDraft } from "./lessons"

export interface CourseMeta {
  kind: "playlist" | "video"
  youtubeId: string
  title: string
  channel: string
  thumbnail: string
  drafts: LessonDraft[]
}

/** Lock after fetching YouTube metadata, then publish the course and lessons together. */
export const persistImport = (meta: CourseMeta, recoverEmpty = false) =>
  db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${`import:${meta.youtubeId}`}, 0))`)
    const existing = await first(tx.select().from(schema.courses).where(eq(schema.courses.youtubeId, meta.youtubeId)))
    if (existing) {
      if (existing.deletedAt) {
        await tx.update(schema.courses).set({ deletedAt: null }).where(eq(schema.courses.id, existing.id))
      }
      // Recovery is explicit: an intentionally empty course must never be filled on a normal re-import.
      if (recoverEmpty && !(await lessonsOfCourse(existing.id, tx)).length) {
        await insertLessons(existing, meta.drafts, {}, tx)
      }
      return { course: existing, created: false }
    }
    const { drafts, ...values } = meta
    const token = newId()
    const [course] = await tx
      .insert(schema.courses)
      .values({
        ...values,
        token,
        line: await nextLine(token, tx),
        lastSyncedAt: Date.now(),
        sortOrder: await topSortOrder(tx),
      })
      .returning()
    await insertLessons(course, drafts, {}, tx)
    return { course, created: true }
  })
