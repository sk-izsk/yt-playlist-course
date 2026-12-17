import type { CourseSummary } from "@/shared/types"
import { splitPinned } from "./library"

export type CourseDrop = { tokens: string[]; pin?: { token: string; pinned: boolean } }
export type DropEdge = "before" | "after"

/** Grid rows read left to right; lists use the vertical midpoint. */
export const dropEdge = (
  point: { x: number; y: number },
  rect: { left: number; top: number; width: number; height: number },
  view: "grid" | "list",
): DropEdge => {
  if (point.y < rect.top) {
    return "before"
  }
  if (point.y > rect.top + rect.height) {
    return "after"
  }
  return (view === "grid" ? point.x > rect.left + rect.width / 2 : point.y > rect.top + rect.height / 2)
    ? "after"
    : "before"
}

/** Section ids are drop targets too, so an empty group can receive its first course. */
export const courseDrop = (
  courses: CourseSummary[],
  active: string,
  over: string,
  edge?: DropEdge,
): CourseDrop | null => {
  const item = courses.find((c) => c.token === active)
  const target = courses.find((c) => c.token === over)
  if (!item || active === over || (!target && over !== "pinned" && over !== "rest")) {
    return null
  }
  const pinned = target?.pinned ?? over === "pinned"
  const groups = splitPinned(courses)
  const destination = (pinned ? groups.pinned : groups.rest).filter((c) => c.token !== active)
  // Keyboard moves keep sortable's index semantics; pointer drops choose the marked edge.
  const original = pinned ? groups.pinned : groups.rest
  const index = target
    ? edge
      ? destination.findIndex((c) => c.token === target.token) + Number(edge === "after")
      : original.findIndex((c) => c.token === target.token)
    : destination.length
  destination.splice(index, 0, { ...item, pinned })
  const other = (pinned ? groups.rest : groups.pinned).filter((c) => c.token !== active)
  const tokens = (pinned ? [...destination, ...other] : [...other, ...destination]).map((c) => c.token)
  if (pinned === item.pinned && tokens.every((token, position) => token === courses[position]?.token)) {
    return null
  }
  return {
    tokens,
    ...(pinned !== item.pinned ? { pin: { token: active, pinned } } : {}),
  }
}
