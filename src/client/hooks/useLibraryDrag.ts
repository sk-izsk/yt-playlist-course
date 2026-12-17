import { useRef, useState } from "react"
import type { CollisionDetection, DragEndEvent, DragOverEvent, DragStartEvent } from "@dnd-kit/core"
import { courseDrop, dropEdge, type DropEdge } from "../lib/course-drop"
import type { CourseSummary } from "@/shared/types"
import type { LibraryView } from "../store/prefs"
import { libraryCollision } from "@/components/home/library/library-drag"
import { useMoveCourse } from "./useCourseActions"

export type DropHint = { token: string; edge: DropEdge } | null

/** Leave measured cards in place; only the overlay moves, so it cannot become its own destination. */
export const useLibraryDrag = (courses: CourseSummary[], view: LibraryView, disabled: boolean) => {
  const move = useMoveCourse()
  const [active, setActive] = useState<CourseSummary | null>(null)
  const [hint, setHint] = useState<DropHint>(null)
  const pointer = useRef<{ x: number; y: number } | null>(null)
  const collisionDetection: CollisionDetection = (args) => {
    pointer.current = args.pointerCoordinates
    return libraryCollision(args)
  }
  const reset = () => {
    setActive(null)
    setHint(null)
    pointer.current = null
  }
  const onDragStart = ({ active: item }: DragStartEvent) => {
    pointer.current = null
    setActive(courses.find((course) => course.token === item.id) ?? null)
  }
  const onDragMove = ({ over }: Pick<DragOverEvent, "over">) => {
    const target = courses.find((course) => course.token === over?.id)
    const keyboardEdge =
      active && target?.pinned === active.pinned && courses.indexOf(active) < courses.indexOf(target)
        ? "after"
        : "before"
    const next =
      over && over.id !== active?.token
        ? {
            token: String(over.id),
            edge: pointer.current ? dropEdge(pointer.current, over.rect, view) : (keyboardEdge as DropEdge),
          }
        : null
    setHint((previous) => (previous?.token === next?.token && previous?.edge === next?.edge ? previous : next))
  }
  const onDragEnd = ({ active: item, over }: DragEndEvent) => {
    if (!disabled && !move.isPending && over) {
      const edge = pointer.current ? dropEdge(pointer.current, over.rect, view) : undefined
      const change = courseDrop(courses, String(item.id), String(over.id), edge)
      if (change) {
        move.mutate(change)
      }
    }
    reset()
  }
  return {
    active,
    hint,
    pending: move.isPending,
    events: { collisionDetection, onDragStart, onDragMove, onDragOver: onDragMove, onDragEnd, onDragCancel: reset },
  }
}
