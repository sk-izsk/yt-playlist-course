import type { CourseSummary } from "@/shared/types"
import { splitPinned } from "./library"

export type CourseDrop = { tokens: string[]; pin?: { token: string; pinned: boolean } }

/** Section ids are drop targets too, so an empty group can receive its first course. */
export const courseDrop = (courses: CourseSummary[], active: string, over: string): CourseDrop | null => {
  const item = courses.find((c) => c.token === active)
  const target = courses.find((c) => c.token === over)
  if (!item || active === over || (!target && over !== "pinned" && over !== "rest")) {
    return null
  }
  const pinned = target?.pinned ?? over === "pinned"
  const groups = splitPinned(courses)
  const destination = (pinned ? groups.pinned : groups.rest).filter((c) => c.token !== active)
  // Same-section drops use the target's original index, as sortable's move operation does.
  const original = pinned ? groups.pinned : groups.rest
  const index = target ? original.findIndex((c) => c.token === target.token) : destination.length
  destination.splice(index, 0, { ...item, pinned })
  const other = (pinned ? groups.rest : groups.pinned).filter((c) => c.token !== active)
  return {
    tokens: (pinned ? [...destination, ...other] : [...other, ...destination]).map((c) => c.token),
    ...(pinned !== item.pinned ? { pin: { token: active, pinned } } : {}),
  }
}
