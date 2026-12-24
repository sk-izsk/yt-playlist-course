import { and, asc, count, eq, isNotNull, sql } from "drizzle-orm"
import { db, first, schema } from "../db/client"
import type { LessonContent } from "@/shared/content-schema"
import type { Transcript } from "../youtube/transcript"
import { normalizeTranscript } from "@/shared/transcript-status"

const { lessons, transcripts, practice, quiz, notes } = schema

export const getTranscript = (lessonToken: string) =>
  first(
    db
      .select({ lang: transcripts.lang, segments: transcripts.segments })
      .from(transcripts)
      .innerJoin(lessons, eq(lessons.id, transcripts.lessonId))
      .where(eq(lessons.token, lessonToken))
      .limit(1),
  )

/** Stores a transcript (or just the status when there is none / it failed). */
export const saveTranscript = (lessonId: number, status: "ok" | "none" | "error", transcript?: Transcript) =>
  db.transaction(async (tx) => {
    const normalized = normalizeTranscript(status, transcript)
    await tx.update(lessons).set({ transcriptStatus: normalized.status }).where(eq(lessons.id, lessonId))
    if (!normalized.transcript) {
      await tx.delete(transcripts).where(eq(transcripts.lessonId, lessonId))
      return
    }
    await tx
      .insert(transcripts)
      .values({ lessonId, ...normalized.transcript })
      .onConflictDoUpdate({ target: transcripts.lessonId, set: normalized.transcript })
  })

/** Replaces summary, practice and quiz in one transaction — re-running an agent is idempotent. */
export const replaceLessonContent = (lessonId: number, content: LessonContent) =>
  db.transaction(async (tx) => {
    await tx
      .update(lessons)
      .set({ summary: content.summary, kind: content.kind, notesUpdatedAt: Date.now() })
      .where(eq(lessons.id, lessonId))
    await tx.delete(practice).where(eq(practice.lessonId, lessonId))
    await tx.delete(quiz).where(eq(quiz.lessonId, lessonId))
    if (content.practice.length) {
      await tx.insert(practice).values(content.practice.map((p) => ({ ...p, lessonId })))
    }
    if (content.quiz.length) {
      await tx.insert(quiz).values(content.quiz.map((q) => ({ ...q, lessonId })))
    }
  })

export const practiceOf = (lessonId: number) =>
  db.select().from(practice).where(eq(practice.lessonId, lessonId)).orderBy(asc(practice.id))

export const quizOf = (lessonId: number) =>
  db.select().from(quiz).where(eq(quiz.lessonId, lessonId)).orderBy(asc(quiz.id))

/** Whole-course reads for the report and the quality checks: one query each, however long the course is. */
export const summariesOf = async (courseId: number) => {
  const rows = await db
    .select({ id: lessons.id, summary: sql<string>`${lessons.summary}` })
    .from(lessons)
    .where(and(eq(lessons.courseId, courseId), isNotNull(lessons.summary)))
    .orderBy(asc(lessons.position))
  return new Map(rows.map((r) => [r.id, r.summary]))
}

/** Correct answers in question order, e.g. "2,0,1", by lesson id. */
export const answerOrdersOf = async (courseId: number) => {
  const rows = await db
    .select({ id: lessons.id, answers: sql<string>`string_agg(${quiz.answerIndex}::text, ',' order by ${quiz.id})` })
    .from(quiz)
    .innerJoin(lessons, eq(lessons.id, quiz.lessonId))
    .where(eq(lessons.courseId, courseId))
    .groupBy(lessons.id)
    .orderBy(asc(lessons.position))
  return new Map(rows.map((r) => [r.id, r.answers]))
}

export const practiceCountsOf = async (courseId: number) => {
  const rows = await db
    .select({ id: lessons.id, n: count() })
    .from(practice)
    .innerJoin(lessons, eq(lessons.id, practice.lessonId))
    .where(eq(lessons.courseId, courseId))
    .groupBy(lessons.id)
  return new Map(rows.map((r) => [r.id, r.n]))
}

export const notesOf = (lessonId: number) =>
  db.select().from(notes).where(eq(notes.lessonId, lessonId)).orderBy(asc(notes.atSec))

export const addNote = async (lessonId: number, atSec: number, text: string) =>
  (await db.insert(notes).values({ lessonId, atSec, text }).returning())[0]

export const deleteNote = async (id: number) =>
  (await db.delete(notes).where(eq(notes.id, id)).returning({ id: notes.id })).length > 0
