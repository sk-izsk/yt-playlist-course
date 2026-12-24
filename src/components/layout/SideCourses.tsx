"use client"

import { useIsMutating } from "@tanstack/react-query"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useCourses } from "@/client/hooks/useCourses"
import { qk } from "@/client/query-keys"
import type { CourseSummary } from "@/shared/types"
import { UpdateChip } from "../common/UpdateChip"
import { DragHandle } from "../home/library/DragHandle"
import type { HandleProps } from "../home/library/SortableItem"
import { SortableLibrary } from "../home/library/SortableLibrary"
import { usePlayer } from "../player/PlayerProvider"
import styles from "./side-courses.module.css"

const SideCourse = ({ course: c, handle }: { course: CourseSummary; handle: HandleProps | null }) => {
  const path = usePathname()
  const { lesson } = usePlayer()
  const open = path.startsWith("/lessons/") ? lesson?.course.token : path.split("/")[2]
  const current = c.token === open
  return (
    <div className={styles.course} data-current={current}>
      <Link href={`/courses/${c.token}`} draggable={false} aria-current={current ? "page" : undefined}>
        <img src={c.thumbnail} alt="" draggable={false} />
        <span>
          <b>{c.title}</b>
          <small className="mono">
            {c.completedCount} of {c.lessonCount}
          </small>
        </span>
      </Link>
      <DragHandle handle={handle} />
      <UpdateChip course={c} />
    </div>
  )
}

/** Every course one click away, in your order; drag to reorder or pin, like in the library. */
export const SideCourses = () => {
  const { data = [] } = useCourses()
  // The library can be saving a move at the same time; a second one would race it.
  const saving = useIsMutating({ mutationKey: qk.courseArrangement }) > 0
  return (
    <nav className={styles.courses} aria-label="Courses">
      {data.length > 0 && <SortableLibrary courses={data} view="list" item={SideCourse} disabled={saving} />}
    </nav>
  )
}
