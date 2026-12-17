import assert from "node:assert/strict"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { db, pool, schema } from "@/server/db/client"
import { hashPassword } from "@/server/auth/login"
import { persistImport } from "@/server/repo/import-course"
import { newId } from "@/server/tokens"
import { meta } from "./courses"

const main = async () => {
  assert.equal(process.env.TUBEWISE_TEST_DATABASE, "1")
  const url = new URL(process.env.DATABASE_URL!)
  assert.equal(url.hostname, "127.0.0.1")
  assert.equal(url.pathname, "/tubewise_browser_fixture")
  try {
    await migrate(db, { migrationsFolder: "drizzle" })
    await db
      .insert(schema.users)
      .values({ username: "fixture-owner", passwordHash: await hashPassword("fixture-password") })
    const titles = [
      "Pinned fixture",
      "Second pinned",
      "Unpinned fixture",
      "Second course",
      "Third course",
      "Fourth course",
    ]
    for (const [index, title] of titles.entries()) {
      const { course } = await persistImport({ ...meta(`fixture-${index}`), title })
      await pool.query("update courses set pinned=$1,demo=true,sort_order=$2 where id=$3", [
        index < 2,
        index,
        course.id,
      ])
      await pool.query("update lessons set transcript_status='none' where course_id=$1", [course.id])
    }
    // A public/private pair lets browser checks distinguish visibility without real course data.
    await db
      .insert(schema.courses)
      .values({ token: newId(), kind: "video", youtubeId: "private-fixture", title: "Private fixture" })
    console.log("Browser fixture ready: fixture-owner / fixture-password")
  } finally {
    await pool.end()
  }
}
void main()
