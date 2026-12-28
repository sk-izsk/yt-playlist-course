"use client"

import Link from "next/link"
import { useCourses } from "@/client/hooks/useCourses"
import { useSession } from "@/client/hooks/useSession"
import { readPos } from "@/client/lib/resume"
import { clock } from "@/shared/format"
import { routeStyle } from "@/shared/lines"
import type { CourseSummary } from "@/shared/types"
import { LineBadge } from "../common/LineBadge"
import { AddLinkForm } from "./AddLinkForm"
import { TransitMap } from "./TransitMap"
import styles from "./home.module.css"

/** The course to continue: started ones first, in library order (pinned first), else the first unfinished one. */
const nextUp = (list: CourseSummary[]) => {
  const open = list.filter((c) => c.nextLesson)
  return open.find((c) => c.completedCount > 0) ?? open[0]
}

const Continue = ({ course: c }: { course: CourseSummary }) => {
  const lesson = c.nextLesson
  if (!lesson) {
    return null
  }
  const at = readPos(lesson.token)
  return (
    <Link href={`/lessons/${lesson.token}`} className={`${styles.next} press`} style={routeStyle(c.line)}>
      <LineBadge title={c.title} />
      <span>
        <small>
          {at
            ? `Resume at ${clock(at)}`
            : `${c.completedCount ? "Next stop" : "First stop"}, lesson ${lesson.position} of ${c.lessonCount}`}
        </small>
        <b>{lesson.title}</b>
      </span>
    </Link>
  )
}

export const Hero = () => {
  const { data = [] } = useCourses()
  const { canEdit } = useSession()
  const course = nextUp(data)

  return (
    <section className={`container ${styles.hero}`}>
      <div className={styles.heroCopy}>
        <h1 className={styles.heroTitle}>Turn a YouTube playlist into a route you finish.</h1>
        <p className={styles.heroSub}>
          Paste a link. Every video becomes a stop with notes, practice and a quiz, laid out as a daily plan you can
          actually keep.
        </p>
        {/* Renders its own card, and nothing for visitors (adding needs login). */}
        <AddLinkForm />
        {canEdit && course && <Continue course={course} />}
        {!canEdit && data[0] && (
          <Link href={`/courses/${data[0].token}`} className={`${styles.sample} press`}>
            Open a sample course
          </Link>
        )}
      </div>
      <TransitMap />
    </section>
  )
}
