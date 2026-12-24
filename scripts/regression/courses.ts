import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import { db, pool, schema } from "@/server/db/client"
import { persistImport, type CourseMeta } from "@/server/repo/import-course"
import { appendPlaylistLessons } from "@/server/repo/sync-course"
import { lessonsOfCourse } from "@/server/repo/lessons"
import { reorderCourses } from "@/server/repo/course-order"
import { newId } from "@/server/tokens"

export const meta = (youtubeId: string): CourseMeta => ({
  youtubeId,
  kind: "playlist",
  title: youtubeId,
  channel: "fixture",
  thumbnail: "",
  drafts: [{ videoId: "video", title: "Lesson", durationSec: 60, thumbnail: "" }],
})

export const checkCourses = async () => {
  const broken = meta("rollback")
  broken.drafts[0].durationSec = 2 ** 40
  await assert.rejects(persistImport(broken))
  assert.equal((await pool.query("select * from courses where youtube_id = 'rollback'")).rowCount, 0)
  assert.equal((await persistImport(meta("rollback"))).created, true)
  const imports = await Promise.all(Array.from({ length: 5 }, () => persistImport(meta("concurrent"))))
  assert.equal(imports.filter((r) => r.created).length, 1)
  assert.equal(new Set(imports.map((r) => r.course.id)).size, 1)
  const course = imports[0].course
  const draft = { videoId: "new", title: "New lesson", durationSec: 30, thumbnail: "" }
  const synced = await Promise.all([
    appendPlaylistLessons(course.id, [draft, draft]),
    appendPlaylistLessons(course.id, [draft]),
  ])
  assert.equal(synced.flat().length, 1)
  assert.deepEqual(
    (await lessonsOfCourse(course.id)).map((l) => l.position),
    [1, 2],
  )

  const empty = meta("empty")
  await db.insert(schema.courses).values({ ...empty, token: newId() })
  const untouched = await persistImport(empty)
  assert.equal((await lessonsOfCourse(untouched.course.id)).length, 0)
  await persistImport(empty, true)
  assert.equal((await lessonsOfCourse(untouched.course.id)).length, 1)
  await persistImport(empty, true)
  assert.equal((await lessonsOfCourse(untouched.course.id)).length, 1)

  const chapters = meta("chapters")
  chapters.kind = "video"
  chapters.drafts = [0, 30].map((startSec) => ({ ...draft, startSec }))
  assert.equal((await lessonsOfCourse((await persistImport(chapters)).course.id)).length, 2)

  // A failed order write must roll back its associated pin change too.
  await pool.query(`CREATE FUNCTION reject_order() RETURNS trigger LANGUAGE plpgsql AS $$
    BEGIN IF NEW.sort_order = 1 THEN RAISE EXCEPTION 'injected failure'; END IF; RETURN NEW; END $$`)
  await pool.query(
    "CREATE TRIGGER reject_order BEFORE UPDATE OF sort_order ON courses FOR EACH ROW EXECUTE FUNCTION reject_order()",
  )
  await assert.rejects(reorderCourses([untouched.course.token, course.token], { token: course.token, pinned: true }))
  assert.equal((await pool.query("select pinned from courses where id=$1", [course.id])).rows[0].pinned, false)
  await pool.query("DROP TRIGGER reject_order ON courses")
  await reorderCourses([course.token, untouched.course.token], { token: course.token, pinned: true })
  assert.equal((await pool.query("select pinned from courses where id=$1", [course.id])).rows[0].pinned, true)
  const order = async () =>
    (
      await pool.query("select id from courses where id = any($1) order by sort_order", [
        [course.id, untouched.course.id],
      ])
    ).rows
  assert.deepEqual(await order(), [{ id: course.id }, { id: untouched.course.id }])
  await reorderCourses([untouched.course.token, course.token])
  assert.deepEqual(await order(), [{ id: untouched.course.id }, { id: course.id }])

  // Migration stops on existing duplicates without deleting any lesson or its content.
  await pool.query("DROP INDEX lessons_video_chapter_unique")
  await db.insert(schema.lessons).values({
    token: newId(),
    courseId: course.id,
    position: 3,
    videoId: "new",
    title: "Duplicate",
  })
  const migration = await readFile("drizzle/0006_plain_ozymandias.sql", "utf8")
  await assert.rejects(pool.query(migration), /Duplicate lessons found/)
  assert.equal((await lessonsOfCourse(course.id)).length, 3)
  await pool.query("delete from lessons where course_id=$1 and position=3", [course.id])
  await pool.query(migration)
  console.log(
    "atomic imports, explicit recovery, sync concurrency, chapter uniqueness, atomic drag and safe migration ok",
  )
}
