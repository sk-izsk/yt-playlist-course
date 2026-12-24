import { and, asc, eq } from "drizzle-orm"
import type { LessonDetail } from "@/shared/types"
import { db, first, schema } from "../db/client"
import { toLessonRow } from "./mappers"
import type { AuthUser } from "../auth/tokens"
import { isOwner, visible } from "./courses"
import { notesOf, practiceOf, quizOf } from "./lesson-content"

const { courses, lessons } = schema

/** Everything the lesson page needs in one payload. */
export const getLessonDetail = async (token: string, user: AuthUser | null): Promise<LessonDetail | null> => {
  // Authorize before fetching any practice, quiz or notes: this finds only lessons the user may open.
  const found = await first(
    db
      .select({ lesson: lessons, course: courses })
      .from(lessons)
      .innerJoin(courses, eq(lessons.courseId, courses.id))
      .where(and(eq(lessons.token, token), visible(user)))
      .limit(1),
  )
  if (!found) {
    return null
  }
  const { lesson, course } = found
  const [siblings, practice, quiz, notes] = await Promise.all([
    db
      .select({ token: lessons.token })
      .from(lessons)
      .where(eq(lessons.courseId, course.id))
      .orderBy(asc(lessons.position)),
    practiceOf(lesson.id),
    quizOf(lesson.id),
    isOwner(user) ? notesOf(lesson.id) : [], // personal notes stay personal, even on a public course
  ])
  const idx = siblings.findIndex((l) => l.token === lesson.token)

  return {
    ...toLessonRow({ ...lesson, hasNotes: lesson.summary != null }),
    ...(isOwner(user) ? {} : { completed: false, isNew: false }),
    startSec: lesson.startSec,
    endSec: lesson.endSec,
    summary: lesson.summary,
    course: { token: course.token, title: course.title, channel: course.channel, line: course.line },
    prevToken: siblings[idx - 1]?.token ?? null,
    nextToken: siblings[idx + 1]?.token ?? null,
    practice,
    quiz,
    notes,
  }
}
