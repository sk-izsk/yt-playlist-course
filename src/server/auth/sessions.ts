import { randomUUID } from "node:crypto"
import { and, desc, eq, isNull, lt, ne, sql } from "drizzle-orm"
import { db, first, schema, type DbExecutor } from "../db/client"
import { decideRefresh } from "./refresh-decision"
import { refreshTokenFor } from "./refresh-token"
import { IDLE_MS, sha256, signAccess, type Role } from "./tokens"

const { sessions, refreshTokens, users } = schema

export type Issued = { access: string; refresh: string }

const issue = async (tx: DbExecutor, sid: string, user: { id: number; role: Role }, now: number) => {
  const refresh = refreshTokenFor(sid, now)
  const hash = sha256(refresh)
  await tx.insert(refreshTokens).values({ hash, sessionId: sid, createdAt: now })
  await tx
    .update(sessions)
    .set({ currentHash: hash, rotatedAt: now, expiresAt: now + IDLE_MS })
    .where(eq(sessions.id, sid))
  // Old hashes only matter while their cookie could still exist (24 h max age).
  await tx
    .delete(refreshTokens)
    .where(and(eq(refreshTokens.sessionId, sid), lt(refreshTokens.createdAt, now - IDLE_MS)))
  return { access: await signAccess({ id: user.id, role: user.role, sid }), refresh }
}

export const startSession = async (user: { id: number; role: Role }): Promise<Issued> => {
  const sid = randomUUID()
  const now = Date.now()
  return db.transaction(async (tx) => {
    await tx
      .insert(sessions)
      .values({ id: sid, userId: user.id, currentHash: "", rotatedAt: now, expiresAt: now + IDLE_MS })
    return issue(tx, sid, user, now)
  })
}

const revokeAll = (tx: DbExecutor, userId: number) =>
  tx
    .update(sessions)
    .set({ revokedAt: Date.now() })
    .where(and(eq(sessions.userId, userId), isNull(sessions.revokedAt)))

/**
 * Rotates a refresh token. Returns null when the user must log in again; presenting a token that was
 * already rotated away (outside the grace window) revokes every session of that user.
 * A burst returns one stable successor in either response order. Only its immediate predecessor has grace.
 */
export const refreshSession = async (refresh: string): Promise<Issued | null> => {
  const hash = sha256(refresh)
  const found = await first(
    db
      .select({ userId: sessions.userId })
      .from(refreshTokens)
      .innerJoin(sessions, eq(refreshTokens.sessionId, sessions.id))
      .where(eq(refreshTokens.hash, hash)),
  )
  if (!found) {
    return null
  }
  return db.transaction(async (tx) => {
    // Coordinate revocation across sessions too, avoiding opposing row-lock orders on replay.
    await tx.execute(sql`select pg_advisory_xact_lock(684321, ${found.userId})`)
    const row = await first(
      tx
        .select({ session: sessions, role: users.role })
        .from(refreshTokens)
        .innerJoin(sessions, eq(refreshTokens.sessionId, sessions.id))
        .innerJoin(users, eq(sessions.userId, users.id))
        .where(eq(refreshTokens.hash, hash))
        .limit(1),
    )
    if (!row) {
      return null
    }
    const previous = await first(
      tx
        .select()
        .from(refreshTokens)
        .where(and(eq(refreshTokens.sessionId, row.session.id), ne(refreshTokens.hash, row.session.currentHash)))
        .orderBy(desc(refreshTokens.createdAt))
        .limit(1),
    )
    const now = Date.now()
    const decision = decideRefresh({ ...row.session, previousHash: previous?.hash }, hash, now)
    if (decision === "reuse") {
      console.warn(`[auth] refresh token reuse on session ${row.session.id}; revoking all sessions`)
      await revokeAll(tx, row.session.userId)
    }
    if (decision === "reuse" || decision === "expired") {
      return null
    }
    if (decision === "reissue") {
      const current = refreshTokenFor(row.session.id, row.session.rotatedAt)
      if (sha256(current) === row.session.currentHash) {
        return {
          access: await signAccess({ id: row.session.userId, role: row.role, sid: row.session.id }),
          refresh: current,
        }
      }
      // Existing pre-upgrade random tokens migrate on their first successful refresh.
      if (hash !== row.session.currentHash) {
        return null
      }
    }
    return issue(
      tx,
      row.session.id,
      { id: row.session.userId, role: row.role },
      Math.max(now, row.session.rotatedAt + 1),
    )
  })
}

export const endSession = async (refresh: string | undefined) => {
  if (!refresh) {
    return
  }
  const row = await first(
    db
      .select()
      .from(refreshTokens)
      .where(eq(refreshTokens.hash, sha256(refresh)))
      .limit(1),
  )
  if (row) {
    await db.update(sessions).set({ revokedAt: Date.now() }).where(eq(sessions.id, row.sessionId))
  }
}
