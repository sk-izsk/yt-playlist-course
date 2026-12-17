import { pool } from "@/server/db/client"

const main = async () => {
  const client = await pool.connect()
  try {
    await client.query("BEGIN READ ONLY")
    const result = await client.query(`SELECT count(*)::int AS groups, coalesce(sum(n - 1), 0)::int AS extra_lessons
      FROM (SELECT count(*) AS n FROM lessons
        GROUP BY course_id, video_id, coalesce(start_sec, -1) HAVING count(*) > 1) duplicates`)
    console.log(result.rows[0])
    const details = await client.query(`SELECT c.token AS course_token, l.token AS lesson_token,
      l.position, l.video_id, l.start_sec, l.title, l.completed_at,
      length(l.summary) AS summary_chars,
      (SELECT count(*)::int FROM practice p WHERE p.lesson_id=l.id) AS practice_count,
      (SELECT count(*)::int FROM quiz q WHERE q.lesson_id=l.id) AS quiz_count,
      (SELECT count(*)::int FROM notes n WHERE n.lesson_id=l.id) AS notes_count
      FROM lessons l JOIN courses c ON c.id=l.course_id
      JOIN (SELECT course_id, video_id, coalesce(start_sec,-1) AS start_key FROM lessons
        GROUP BY course_id, video_id, coalesce(start_sec,-1) HAVING count(*) > 1) d
      ON l.course_id=d.course_id AND l.video_id=d.video_id AND coalesce(l.start_sec,-1)=d.start_key
      ORDER BY l.course_id, l.position`)
    console.table(details.rows)
    await client.query("ROLLBACK")
  } finally {
    client.release()
    await pool.end()
  }
}
void main()
