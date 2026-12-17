import assert from "node:assert/strict"
import { db, pool, schema } from "@/server/db/client"
import { checkLogin, hashPassword } from "@/server/auth/login"
import { startSession, refreshSession } from "@/server/auth/sessions"
import { GRACE_MS } from "@/server/auth/refresh-decision"
import { sha256 } from "@/server/auth/tokens"

export const checkAuth = async () => {
  const [user] = await db
    .insert(schema.users)
    .values({
      username: "owner",
      passwordHash: await hashPassword("fixture-password"),
    })
    .returning()
  const failures = await Promise.allSettled(Array.from({ length: 5 }, () => checkLogin("owner", "wrong")))
  assert(failures.every((r) => r.status === "rejected"))
  const attempt = (await pool.query("select * from login_attempts where username='owner'")).rows[0]
  assert.equal(attempt.failures, 5)
  assert(Number(attempt.locked_until) > Date.now())
  await assert.rejects(checkLogin("owner", "fixture-password"), /Too many/)
  await pool.query("update login_attempts set locked_until=1 where username='owner'")
  await assert.rejects(checkLogin("owner", "wrong"), /Wrong username/)
  assert.equal((await pool.query("select failures from login_attempts where username='owner'")).rows[0].failures, 1)
  assert.equal((await checkLogin("owner", "fixture-password")).id, user.id)
  assert.equal((await pool.query("select * from login_attempts")).rowCount, 0)
  await Promise.allSettled(["unknown1", "unknown2", "unknown3"].map((name) => checkLogin(name, "wrong")))
  assert.equal((await pool.query("select * from login_attempts")).rowCount, 0)

  const realNow = Date.now
  let now = realNow()
  Date.now = () => now
  try {
    for (const order of [
      [0, 1],
      [1, 0],
    ]) {
      const initial = await startSession(user)
      now += GRACE_MS + 1
      const responses = await Promise.all([refreshSession(initial.refresh), refreshSession(initial.refresh)])
      assert(responses[0] && responses[1])
      assert.equal(responses[0].refresh, responses[1].refresh)
      let browser = initial.refresh
      for (const index of order) {
        browser = responses[index]!.refresh
      }
      now += GRACE_MS + 1
      const next = await refreshSession(browser)
      assert(next, "Delayed overlapping responses must leave a usable token after grace")
      assert.notEqual(next.refresh, browser)
      const evidence = await pool.query("select hash from refresh_tokens where hash=$1", [sha256(initial.refresh)])
      assert.equal(evidence.rowCount, 1)
      now += GRACE_MS + 1
      assert.equal(await refreshSession(initial.refresh), null, "Actual replay outside grace is rejected")
      assert.equal(await refreshSession(next.refresh), null, "Replay revokes the session")
    }
    const expired = await startSession(user)
    await pool.query("update sessions set expires_at=1 where current_hash=$1", [sha256(expired.refresh)])
    assert.equal(await refreshSession(expired.refresh), null)
  } finally {
    Date.now = realNow
  }
  console.log("atomic lockout, login reset, bounded unknown names and refresh response order/replay ok")
}
