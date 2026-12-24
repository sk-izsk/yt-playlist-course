import type { CourseSummary } from "@/shared/types"

/** Case-insensitive match on title, channel or id prefix. */
export const filterCourses = (list: CourseSummary[], query: string) => {
  const q = query.trim().toLowerCase()
  if (!q) {
    return list
  }
  return list.filter(
    (c) => c.title.toLowerCase().includes(q) || c.channel.toLowerCase().includes(q) || c.token.startsWith(q),
  )
}

export const splitPinned = (list: CourseSummary[]) => ({
  pinned: list.filter((c) => c.pinned),
  rest: list.filter((c) => !c.pinned),
})
