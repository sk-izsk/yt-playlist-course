import { findCourse } from "@/server/repo/courses"
import { lessonsOfCourse } from "@/server/repo/lessons"
import { importCourse } from "@/server/services/import-course"
import { pool } from "@/server/db/client"

const main = async () => {
  try {
    const course = await findCourse(process.argv[2] ?? "")
    if (!course || (await lessonsOfCourse(course.id)).length) {
      throw new Error("Pass the full UUID of a live, empty course that you deliberately want to recover")
    }
    const url =
      course.kind === "playlist"
        ? `https://www.youtube.com/playlist?list=${course.youtubeId}`
        : `https://www.youtube.com/watch?v=${course.youtubeId}`
    const result = await importCourse(url, { recoverEmpty: true })
    await result.transcripts
    console.log(`Recovered ${result.token}`)
  } finally {
    await pool.end()
  }
}
void main()
