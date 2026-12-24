import { findCourse } from "../repo/courses"
import type { AuthUser } from "../auth/tokens"
import { answerOrdersOf, getTranscript, practiceCountsOf, summariesOf } from "../repo/lesson-content"
import { getLessonDetail } from "../repo/lesson-detail"
import { lessonsOfCourse } from "../repo/lessons"
import { compactTranscript } from "@/shared/transcript-compact"
import { HEAD_SEC, targetChars, type LessonContext, type ReportData, type TranscriptMode } from "@/shared/agent-format"

/** Everything an agent needs to write one lesson's notes (the CLI `show` and the agent API both use it). */
export const lessonContext = async (
  token: string,
  user: AuthUser | null,
  mode: TranscriptMode = "compact",
): Promise<LessonContext | null> => {
  const lesson = await getLessonDetail(token, user)
  if (!lesson) {
    return null
  }
  const t = await getTranscript(token)
  const start = lesson.startSec ?? 0
  const lines = t ? (mode === "head" ? t.segments.filter(([sec]) => sec < start + HEAD_SEC) : t.segments) : []
  return {
    lesson,
    targetChars: targetChars(lesson.durationSec),
    transcript: t ? { lang: t.lang, mode, lines: mode === "full" ? lines : compactTranscript(lines) } : null,
  }
}

/** The per-lesson table behind `report` (counts only; formatting is in shared/agent-format). */
export const reportData = async (courseToken: string): Promise<ReportData | null> => {
  const course = await findCourse(courseToken)
  if (!course) {
    return null
  }
  const [lessons, summaries, answerOrders, practiceCounts] = await Promise.all([
    lessonsOfCourse(course.id),
    summariesOf(course.id),
    answerOrdersOf(course.id),
    practiceCountsOf(course.id),
  ])
  const rows = lessons.map((l) => {
    const summary = summaries.get(l.id)
    const minutes = Math.round(l.durationSec / 60)
    if (!summary) {
      return { position: l.position, minutes, kind: null }
    }
    const answers = answerOrders.get(l.id) ?? ""
    return {
      position: l.position,
      minutes,
      kind: l.kind,
      summaryChars: summary.length,
      timestamps: (summary.match(/#t=\d+/g) ?? []).length,
      practice: practiceCounts.get(l.id) ?? 0,
      quiz: answers ? answers.split(",").length : 0,
      answers,
    }
  })
  return { title: course.title, rows }
}

/** Lessons of a course with what the Mac needs to fetch and slice their transcripts. */
export const transcriptTargets = async (courseToken: string) => {
  const course = await findCourse(courseToken)
  if (!course) {
    return null
  }
  return (await lessonsOfCourse(course.id)).map((l) => ({
    token: l.token,
    position: l.position,
    title: l.title,
    videoId: l.videoId,
    startSec: l.startSec,
    endSec: l.endSec,
    transcriptStatus: l.transcriptStatus,
  }))
}
