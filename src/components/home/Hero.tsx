"use client"

import { readPos } from "@/client/lib/resume"
import { courseTape } from "@/client/lib/course-tape"
import { useCourses } from "@/client/hooks/useCourses"
import { useSession } from "@/client/hooks/useSession"
import { clock, humanDuration } from "@/shared/format"
import type { CourseSummary } from "@/shared/types"
import Link from "next/link"
import { TurnableTape } from "../tape/TurnableTape"
import styles from "./home.module.css"

/** The course to continue: started ones first, in library order (pinned first), else the first unfinished one. */
const nextUp = (list: CourseSummary[]) => {
  const open = list.filter((c) => c.nextLesson)
  return open.find((c) => c.completedCount > 0) ?? open[0]
}

const NextUp = ({ course: c, lesson }: { course: CourseSummary; lesson: NonNullable<CourseSummary["nextLesson"]> }) => {
  const at = readPos(lesson.token)
  return (
    <div>
      <p>Next up in {c.title}</p>
      <h1 className={styles.heroTitle}>{lesson.title}</h1>
      <p>
        Lesson {lesson.position} of {c.lessonCount}, {humanDuration(lesson.durationSec)}
      </p>
      <Link href={`/lessons/${lesson.token}`} className={styles.play}>
        {at ? `Resume at ${clock(at)}` : `Play lesson ${lesson.position}`}
      </Link>
    </div>
  )
}

const Welcome = ({ course, canEdit }: { course?: CourseSummary; canEdit: boolean }) => (
  <div>
    <h1 className={styles.heroTitle}>Turn a YouTube playlist into a course you finish</h1>
    <p>
      Paste a link and every video becomes a lesson with notes, practice problems and a quiz, split into a daily plan.
    </p>
    {canEdit ? (
      <a href="#add" className={styles.play}>
        Add your first course
      </a>
    ) : (
      course && (
        <Link href={`/courses/${course.token}`} className={styles.play}>
          Open {course.title.length > 28 ? "a sample course" : course.title}
        </Link>
      )
    )}
  </div>
)

export const Hero = () => {
  const { data = [], isLoading } = useCourses()
  const { canEdit } = useSession()
  const course = nextUp(data) ?? data[0]
  const lesson = canEdit ? course?.nextLesson : null

  return (
    <section className={styles.hero} aria-busy={isLoading}>
      <div className="container">
        {!isLoading &&
          (course && lesson ? (
            <NextUp course={course} lesson={lesson} />
          ) : (
            <Welcome course={course} canEdit={canEdit && !course} />
          ))}
        {!isLoading && (
          <TurnableTape
            sceneClass={styles.heroTape}
            {...(course ? courseTape(course) : { line: 3, spine: "Tubewise", label: "Your first course" })}
          />
        )}
      </div>
    </section>
  )
}
