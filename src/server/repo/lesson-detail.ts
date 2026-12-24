import type { LessonDetail } from "@/shared/types"
import { toLessonRow } from "./mappers"
import type { AuthUser } from "../auth/tokens"
import { findCourseById, isOwner } from "./courses"
import { findLesson, lessonsOfCourse } from "./lessons"
import { notesOf, practiceOf, quizOf } from "./lesson-content"

/** Everything the lesson page needs in one payload. */
export const getLessonDetail = async (token: string, user: AuthUser | null): Promise<LessonDetail | null> => {
  const lesson = await findLesson(token)
  if (!lesson) {
    return null
  }

  const course = await findCourseById(lesson.courseId)
  // Authorize before fetching any lesson material; deletion can race the first lookup.
  if (!course || (!isOwner(user) && !course.demo)) {
    return null
  }
  const [siblings, practice, quiz, notes] = await Promise.all([
    lessonsOfCourse(lesson.courseId),
    practiceOf(lesson.id),
    quizOf(lesson.id),
    isOwner(user) ? notesOf(lesson.id) : [], // personal notes stay personal, even on a public course
  ])
  const idx = siblings.findIndex((l) => l.id === lesson.id)

  return {
    ...toLessonRow(lesson),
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
