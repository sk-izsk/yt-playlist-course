"use client"

import { useSortable } from "@dnd-kit/sortable"
import type { DropEdge } from "@/client/lib/course-drop"
import type { LibraryView } from "@/client/store/prefs"
import type { ReactNode, SyntheticEvent } from "react"
import styles from "./library.module.css"

export type HandleProps = Pick<ReturnType<typeof useSortable>, "attributes" | "listeners"> & { disabled?: boolean }

interface Props {
  id: string
  disabled?: boolean
  edge?: DropEdge
  view: LibraryView
  /** The grip keeps keyboard activation; mouse and touch activation cover the whole card. */
  children: (handle: HandleProps | null) => ReactNode
}

export const SortableItem = ({ id, disabled, children, edge, view }: Props) => {
  const { attributes, listeners, setNodeRef, isDragging } = useSortable({ id, disabled })
  const keyboardListeners = listeners?.onKeyDown ? { onKeyDown: listeners.onKeyDown } : undefined
  const start = (event: SyntheticEvent, name: "onMouseDown" | "onTouchStart") => {
    const target = event.target
    if (disabled || !(target instanceof Element)) {
      return
    }
    const control = target.closest("button, input, textarea, select, [role='checkbox'], [contenteditable='true']")
    if (control && !control.hasAttribute("data-drag-handle")) {
      return
    }
    listeners?.[name]?.(event)
  }
  return (
    <div
      ref={setNodeRef}
      role="presentation"
      className={styles.sortableItem}
      data-drop-edge={edge}
      data-view={view}
      data-draggable={!disabled}
      onMouseDown={(event) => start(event, "onMouseDown")}
      onTouchStart={(event) => start(event, "onTouchStart")}
      onDragStart={(event) => event.preventDefault()}
      style={{
        opacity: isDragging ? 0.25 : 1,
      }}
    >
      {children({ attributes, listeners: keyboardListeners, disabled })}
    </div>
  )
}
