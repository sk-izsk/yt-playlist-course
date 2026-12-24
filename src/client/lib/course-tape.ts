import { humanDuration } from "@/shared/format"
import type { CourseSummary } from "@/shared/types"

/** How a course looks as a cassette. */
export const courseTape = (c: CourseSummary) => ({
  line: c.line,
  spine: c.title,
  label: "",
  cover: c.thumbnail,
  right: humanDuration(c.totalSec),
  progress: c.lessonCount ? c.completedCount / c.lessonCount : 0,
})
