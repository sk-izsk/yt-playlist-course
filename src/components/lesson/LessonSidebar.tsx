"use client"

import Link from "next/link"
import { useEffect, useRef } from "react"
import type { PlanDay } from "@/client/lib/plan"
import type { LessonDetail } from "@/shared/types"
import { LessonRow } from "../course/LessonRow"
import styles from "./deck.module.css"

interface Props {
  lesson: LessonDetail
  days: PlanDay[]
  /** Hidden in theater, which loses its scroll position. */
  hidden: boolean
}

/** Every lesson of the course next to the video, grouped by day, opened at the current one. */
export const LessonSidebar = ({ lesson, days, hidden }: Props) => {
  const list = useRef<HTMLOListElement>(null)
  const loaded = days.length > 0
  useEffect(() => {
    if (!loaded || hidden) {
      return
    }
    const current = list.current?.querySelector<HTMLElement>("[aria-current=page]")
    if (current) {
      list.current!.scrollTop = current.offsetTop - 38 // below the sticky day heading; the page itself never jumps
    }
  }, [loaded, hidden])

  return (
    <aside className={styles.side} aria-label="Lessons">
      <div>
        <h2>Lessons</h2>
        <ol ref={list}>
          {days.map((d) => (
            <li key={d.index}>
              <h3>Day {d.index + 1}</h3>
              {d.lessons.map((l) => (
                <LessonRow key={l.token} lesson={l} compact current={l.token === lesson.token} />
              ))}
            </li>
          ))}
        </ol>
        <Link href={`/courses/${lesson.course.token}`} className={styles.back}>
          Back to the tapes
        </Link>
      </div>
    </aside>
  )
}
