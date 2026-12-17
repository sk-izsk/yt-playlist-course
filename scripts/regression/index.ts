import assert from "node:assert/strict"

const main = async () => {
  assert.equal(process.env.TUBEWISE_TEST_DATABASE, "1", "Run via make regression, never against a real database")
  const url = new URL(process.env.DATABASE_URL!)
  assert.equal(url.hostname, "127.0.0.1")
  assert.equal(url.pathname, "/tubewise_regression")
  const { db, pool, backupPool } = await import("@/server/db/client")
  try {
    const { migrate } = await import("drizzle-orm/node-postgres/migrator")
    await migrate(db, { migrationsFolder: "drizzle" })
    await (await import("./courses")).checkCourses()
    await (await import("./auth")).checkAuth()
    await (await import("./visibility")).checkVisibility()
    await (await import("./backups")).checkBackups()
    console.log("All isolated database and backup regressions passed")
  } finally {
    await backupPool?.end()
    await pool.end()
  }
}
void main()
