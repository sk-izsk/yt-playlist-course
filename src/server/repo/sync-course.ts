import { eq } from "drizzle-orm"
import { db, schema } from "../db/client"
import { insertLessons, lessonsOfCourse, maxPosition, type LessonDraft } from "./lessons"

/** The row lock coordinates CLI, API and different server processes. YouTube fetching happens before this. */
export const appendPlaylistLessons = (courseId: number, drafts: LessonDraft[]) =>
  db.transaction(async (tx) => {
    const [course] = await tx.select().from(schema.courses).where(eq(schema.courses.id, courseId)).for("update")
    if (!course || course.deletedAt || course.kind !== "playlist") {
      return []
    }
    const known = new Set((await lessonsOfCourse(courseId, tx)).map((l) => l.videoId))
    const fresh = drafts.filter((draft) => {
      if (known.has(draft.videoId)) {
        return false
      }
      known.add(draft.videoId)
      return true
    })
    const inserted = await insertLessons(
      course,
      fresh,
      { afterPosition: await maxPosition(courseId, tx), isNew: true },
      tx,
    )
    await tx
      .update(schema.courses)
      .set({ lastSyncedAt: Date.now(), availableUpdates: 0 })
      .where(eq(schema.courses.id, courseId))
    return inserted
  })
