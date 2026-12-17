"use client"

import { useSortable } from "@dnd-kit/sortable"
import type { DropEdge } from "@/client/lib/course-drop"
import type { LibraryView } from "@/client/store/prefs"
import type { ReactNode } from "react"
import styles from "./library.module.css"

export type HandleProps = Pick<ReturnType<typeof useSortable>, "attributes" | "listeners"> & { disabled?: boolean }

interface Props {
  id: string
  disabled?: boolean
  edge?: DropEdge
  view: LibraryView
  /** Render prop: spread `handle` onto the drag handle so the rest of the card stays clickable. */
  children: (handle: HandleProps | null) => ReactNode
}

export const SortableItem = ({ id, disabled, children, edge, view }: Props) => {
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({ id, disabled })
  return (
    <div
      ref={setNodeRef}
      className={styles.sortableItem}
      data-drop-edge={edge}
      data-view={view}
      style={{
        opacity: isDragging ? 0.25 : 1,
      }}
    >
      {children({ attributes, listeners, disabled })}
    </div>
  )
}
