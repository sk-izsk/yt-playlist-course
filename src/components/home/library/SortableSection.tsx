"use client"

import { useDndContext, useDroppable } from "@dnd-kit/core"
import { SortableContext } from "@dnd-kit/sortable"
import type { DropHint } from "@/client/hooks/useLibraryDrag"
import type { LibraryView } from "@/client/store/prefs"
import type { CourseSummary } from "@/shared/types"
import type { ComponentType } from "react"
import { SortableItem, type HandleProps } from "./SortableItem"
import styles from "./library.module.css"

export type CourseItem = ComponentType<{ course: CourseSummary; handle: HandleProps | null }>

interface Props {
  id: "pinned" | "rest"
  title: string
  courses: CourseSummary[]
  view: LibraryView
  item: CourseItem
  dragDisabled: boolean
  showEmpty: boolean
  hint: DropHint
}

/** Both sections share the library's drag context, including their empty drop targets. */
export const SortableSection = ({ id, title, courses, view, item: Item, dragDisabled, showEmpty, hint }: Props) => {
  const { setNodeRef } = useDroppable({ id, disabled: dragDisabled, data: { empty: !courses.length } })
  const { over, active } = useDndContext()
  if (!courses.length && !showEmpty) {
    return null
  }

  const ids = courses.map((c) => c.token)

  return (
    <section
      ref={setNodeRef}
      className={styles.section}
      aria-label={title}
      data-over={Boolean(active && (over?.id === id || ids.includes(String(over?.id))))}
    >
      <h3 className={styles.sectionTitle}>{title}</h3>
      <SortableContext id={id} items={ids} strategy={() => null}>
        <div className={view === "grid" ? styles.grid : styles.list}>
          {courses.map((c) => (
            <SortableItem
              key={c.token}
              id={c.token}
              disabled={dragDisabled}
              edge={hint?.token === c.token ? hint.edge : undefined}
              view={view}
            >
              {(handle) => <Item course={c} handle={handle} />}
            </SortableItem>
          ))}
        </div>
        {!courses.length && (
          <div className={styles.dropTarget}>Drag a course here to {id === "pinned" ? "pin" : "unpin"} it</div>
        )}
      </SortableContext>
    </section>
  )
}
