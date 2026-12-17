import { eq, min } from "drizzle-orm"
import { pickLine } from "@/shared/lines"
import { db, first, schema, type DbExecutor } from "../db/client"

const { courses } = schema

/** Sort value that places a new course above every existing one. */
export const topSortOrder = async (executor: DbExecutor = db) => {
  const row = await first(executor.select({ m: min(courses.sortOrder) }).from(courses))
  return (row?.m ?? 0) - 1
}

/** Line colour for a new course: the least-used one (see pickLine). */
export const nextLine = async (token: string, executor: DbExecutor = db) =>
  pickLine(
    token,
    (await executor.select({ line: courses.line }).from(courses)).map((r) => r.line),
  )

/** Persists drag & drop order: each token's index becomes its sort value. */
export const reorderCourses = (tokens: string[], pin?: { token: string; pinned: boolean }) =>
  db.transaction(async (tx) => {
    if (pin) {
      await tx.update(courses).set({ pinned: pin.pinned }).where(eq(courses.token, pin.token))
    }
    for (const [i, token] of tokens.entries()) {
      await tx.update(courses).set({ sortOrder: i }).where(eq(courses.token, token))
    }
  })

/** Demo courses are the only ones logged-out visitors can open (see repo/courses.ts). */
export const setDemo = async (token: string, demo: boolean) =>
  (await db.update(courses).set({ demo }).where(eq(courses.token, token)).returning({ id: courses.id })).length > 0

export const setPinned = async (token: string, pinned: boolean) =>
  (await db.update(courses).set({ pinned }).where(eq(courses.token, token)).returning({ id: courses.id })).length > 0
