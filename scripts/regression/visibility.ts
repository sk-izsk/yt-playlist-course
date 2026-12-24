import assert from "node:assert/strict"
import { db, pool, withSource, schema } from "@/server/db/client"
import { OWNER, getCourseDetail, listCourses } from "@/server/repo/courses"
import { getLessonDetail } from "@/server/repo/lesson-detail"
import { lessonContext, reportData } from "@/server/services/agent-context"
import { listTrash, purgeTrash } from "@/server/repo/trash"
import { listEvents } from "@/server/repo/events"
import { saveTranscript, getTranscript } from "@/server/repo/lesson-content"
import { persistImport } from "@/server/repo/import-course"
import { lessonsOfCourse } from "@/server/repo/lessons"
import { meta } from "./courses"

export const checkVisibility = async () => {
  const { course } = await persistImport(meta("visibility"))
  const [lesson] = await lessonsOfCourse(course.id)
  const demo = { id: 0, sid: "", role: "demo" as const }
  assert.equal(await lessonContext(lesson.token, null), null)
  assert.equal(await lessonContext(lesson.token, demo), null)
  assert(await lessonContext(lesson.token, OWNER))
  await pool.query("update courses set demo=true where id=$1", [course.id])
  assert(await lessonContext(lesson.token, null))
  assert(await lessonContext(lesson.token, demo))
  await pool.query("insert into notes(lesson_id,at_sec,text,created_at) values($1,1,'private',1)", [lesson.id])
  assert.equal((await getLessonDetail(lesson.token, null))?.notes.length, 0, "Personal notes never reach visitors")
  assert.equal((await getLessonDetail(lesson.token, demo))?.notes.length, 0)
  assert.equal((await getLessonDetail(lesson.token, OWNER))?.notes.length, 1)

  const summaryFor = async (user: typeof OWNER | null) =>
    (await listCourses(user)).find((c) => c.token === course.token)
  assert.equal((await summaryFor(OWNER))?.nextLesson?.token, lesson.token)
  assert.equal((await summaryFor(null))?.nextLesson, null, "Visitors can't read progress from the next lesson")
  await pool.query("update lessons set completed_at=1 where id=$1", [lesson.id])
  assert.notEqual((await summaryFor(OWNER))?.nextLesson?.token, lesson.token, "Next up skips finished lessons")

  await saveTranscript(lesson.id, "ok", { lang: "en", segments: [[1, "usable"]] })
  assert(await getTranscript(lesson.token))
  await saveTranscript(lesson.id, "ok", { lang: "en", segments: [] })
  assert.equal(await getTranscript(lesson.token), undefined)
  assert.equal((await lessonsOfCourse(course.id))[0].transcriptStatus, "none")

  // The report and the quality checks read the whole course at once; counts must match the lesson's own rows.
  const quizRow = { lessonId: lesson.id, question: "q", options: ["a", "b", "c"] }
  await db.insert(schema.quiz).values([2, 0, 1].map((answerIndex) => ({ ...quizRow, answerIndex })))
  await db.insert(schema.practice).values({ lessonId: lesson.id, difficulty: "easy", title: "p", prompt: "p" })
  const pending = { position: 1, minutes: 1, kind: null }
  assert.deepEqual((await reportData(course.token))?.rows, [pending], "Quiz rows alone don't make a lesson finished")
  await pool.query("update lessons set summary='[0:01](#t=1)', lesson_kind='core' where id=$1", [lesson.id])
  assert.deepEqual((await reportData(course.token))?.rows, [
    { ...pending, kind: "core", summaryChars: 12, timestamps: 1, practice: 1, quiz: 3, answers: "2,0,1" },
  ])
  assert.equal((await getCourseDetail(course.token, null))?.lessons[0].hasNotes, true)
  await pool.query("update courses set demo=false where id=$1", [course.id])
  assert.equal(await getCourseDetail(course.token, null), null, "Private courses stay private")

  await pool.query("update courses set deleted_at=1 where id=$1", [course.id])
  assert.equal(await getLessonDetail(lesson.token, OWNER), null, "Lessons of a course in the trash are gone")
  assert.equal(await getCourseDetail(course.token, OWNER), null)
  await withSource("backup", async () => {
    await Promise.all([listCourses(OWNER), getLessonDetail(lesson.token, OWNER), listEvents(), listTrash()])
    await assert.rejects(
      db.insert(schema.events).values({ kind: "info", title: "forbidden" }),
      (err: unknown) => err instanceof Error && (err.cause as { code?: string })?.code === "25006",
    )
    assert.throws(() => purgeTrash(), /live database/)
  })
  assert.equal((await pool.query("select id from courses where id=$1", [course.id])).rowCount, 1)
  await purgeTrash()
  assert.equal((await pool.query("select id from courses where id=$1", [course.id])).rowCount, 0)
  console.log(
    "private/demo/owner context, course report, trashed lessons, empty transcripts and read-only backup browsing ok",
  )
}
