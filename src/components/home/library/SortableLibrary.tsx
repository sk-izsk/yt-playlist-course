"use client"

import { DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from "@dnd-kit/core"
import { libraryKeyboardCoordinates } from "./library-drag"
import { useLibraryDrag } from "@/client/hooks/useLibraryDrag"
import { useSession } from "@/client/hooks/useSession"
import { useDbSource } from "@/client/hooks/useDbSource"
import { splitPinned } from "@/client/lib/library"
import type { LibraryView } from "@/client/store/prefs"
import type { CourseSummary } from "@/shared/types"
import { SortableSection } from "./SortableSection"
import { CourseCard } from "./CourseCard"
import { CourseListRow } from "./CourseListRow"
import styles from "./library.module.css"

export const SortableLibrary = ({
  courses,
  view,
  disabled,
}: {
  courses: CourseSummary[]
  view: LibraryView
  disabled: boolean
}) => {
  const { canEdit } = useSession()
  const { source } = useDbSource()
  const showTargets = canEdit && source === "live" && !disabled
  const drag = useLibraryDrag(courses, view, !showTargets)
  const dragDisabled = !showTargets || drag.pending
  const { pinned, rest } = splitPinned(courses)
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: libraryKeyboardCoordinates }),
  )
  const Preview = view === "grid" ? CourseCard : CourseListRow
  return (
    <DndContext sensors={sensors} {...drag.events}>
      <SortableSection
        id="pinned"
        title="Pinned"
        courses={pinned}
        view={view}
        dragDisabled={dragDisabled}
        showEmpty={showTargets}
        hint={drag.hint}
      />
      <SortableSection
        id="rest"
        title="All courses"
        courses={rest}
        view={view}
        dragDisabled={dragDisabled}
        showEmpty={showTargets}
        hint={drag.hint}
      />
      <DragOverlay dropAnimation={null}>
        {drag.active && (
          <div className={styles.dragPreview} aria-hidden="true">
            <Preview course={drag.active} handle={null} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  )
}
