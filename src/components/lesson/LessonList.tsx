"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useCourse } from "@/client/hooks/useCourse"
import { splitIntoDays } from "@/client/lib/plan"
import { usePrefs } from "@/client/store/prefs"
import type { LessonDetail } from "@/shared/types"
import { LessonRow } from "../course/LessonRow"
import styles from "./deck.module.css"

/** Every lesson of the course under the player, grouped by day. Folded until you ask; then it opens at the current one. */
export const LessonList = ({ lesson }: { lesson: LessonDetail }) => {
  const { data: course } = useCourse(lesson.course.token)
  const { dailyMinutes, theater } = usePrefs()
  const days = useMemo(() => (course ? splitIntoDays(course.lessons, dailyMinutes) : []), [course, dailyMinutes])
  const list = useRef<HTMLOListElement>(null)
  const loaded = days.length > 0
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const current = loaded && open && !theater && list.current?.querySelector<HTMLElement>("[aria-current=page]")
    if (current) {
      list.current!.scrollTop = current.offsetTop - 40 // below the sticky day heading; the page itself never jumps
    }
  }, [loaded, open, theater]) // hidden in theater, which loses its scroll position

  return (
    <details className={styles.lessons} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary>All lessons</summary>
      <ol ref={list}>
        {days.map((d) => (
          <li key={d.index}>
            <h3>Day {d.index + 1}</h3>
            {d.lessons.map((l) => (
              <LessonRow key={l.token} lesson={l} current={l.token === lesson.token} />
            ))}
          </li>
        ))}
      </ol>
    </details>
  )
}
