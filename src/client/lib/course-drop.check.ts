import assert from "node:assert/strict"
import { courseDrop } from "./course-drop"
import type { CourseSummary } from "@/shared/types"

const courses = [
  { token: "a", pinned: true },
  { token: "b", pinned: true },
  { token: "c", pinned: false },
  { token: "d", pinned: false },
] as CourseSummary[]
assert.deepEqual(courseDrop(courses, "a", "b"), { tokens: ["b", "a", "c", "d"] })
assert.deepEqual(courseDrop(courses, "c", "a"), { tokens: ["c", "a", "b", "d"], pin: { token: "c", pinned: true } })
assert.deepEqual(courseDrop(courses, "a", "d"), { tokens: ["b", "c", "a", "d"], pin: { token: "a", pinned: false } })
assert.deepEqual(courseDrop(courses.slice(2), "c", "pinned"), { tokens: ["c", "d"], pin: { token: "c", pinned: true } })
assert.deepEqual(courseDrop(courses.slice(0, 2), "a", "rest"), {
  tokens: ["b", "a"],
  pin: { token: "a", pinned: false },
})
assert.equal(courseDrop(courses, "a", "outside"), null)
assert.equal(courseDrop(courses, "missing", "pinned"), null)
console.log("course drop ok")
