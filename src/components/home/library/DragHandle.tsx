import { HolderOutlined } from "@ant-design/icons"
import type { HandleProps } from "./SortableItem"
import styles from "./library.module.css"
import { useSession } from "@/client/hooks/useSession"

/** Keep the grip in place while a save temporarily disables dragging. */
export const DragHandle = ({ handle }: { handle: HandleProps | null }) => {
  const { canEdit } = useSession() // visitors read only
  if (!handle) {
    return null
  }
  if (!canEdit) {
    return null
  }
  return (
    <button
      type="button"
      data-drag-handle
      disabled={handle.disabled}
      className={styles.toolBtn}
      aria-label="Drag to reorder"
      title={
        handle.disabled
          ? "Reordering is temporarily unavailable"
          : "Drag to reorder or move between Pinned and All courses"
      }
      {...handle.attributes}
      {...handle.listeners}
    >
      <HolderOutlined />
    </button>
  )
}
