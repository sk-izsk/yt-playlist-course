"use client"

import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core"
import { libraryCollision, libraryKeyboardCoordinates } from "./library-drag"
import { useMoveCourse } from "@/client/hooks/useCourseActions"
import { useSession } from "@/client/hooks/useSession"
import { useDbSource } from "@/client/hooks/useDbSource"
import { courseDrop } from "@/client/lib/course-drop"
import { splitPinned } from "@/client/lib/library"
import type { LibraryView } from "@/client/store/prefs"
import type { CourseSummary } from "@/shared/types"
import { SortableSection } from "./SortableSection"

export const SortableLibrary = ({
  courses,
  view,
  disabled,
}: {
  courses: CourseSummary[]
  view: LibraryView
  disabled: boolean
}) => {
  const move = useMoveCourse()
  const { canEdit } = useSession()
  const { source } = useDbSource()
  const dragDisabled = disabled || !canEdit || source !== "live" || move.isPending
  const { pinned, rest } = splitPinned(courses)
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: libraryKeyboardCoordinates }),
  )
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (dragDisabled || !over) {
      return
    }
    const change = courseDrop(courses, String(active.id), String(over.id))
    if (change) {
      move.mutate(change)
    }
  }
  return (
    <DndContext sensors={sensors} collisionDetection={libraryCollision} onDragEnd={onDragEnd}>
      <SortableSection
        id="pinned"
        title="Pinned"
        courses={pinned}
        view={view}
        dragDisabled={dragDisabled}
        showEmpty={!dragDisabled}
      />
      <SortableSection
        id="rest"
        title="All courses"
        courses={rest}
        view={view}
        dragDisabled={dragDisabled}
        showEmpty={!dragDisabled}
      />
    </DndContext>
  )
}
