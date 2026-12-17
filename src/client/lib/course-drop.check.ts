import assert from "node:assert/strict"
import { courseDrop, dropEdge } from "./course-drop"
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
assert.deepEqual(courseDrop(courses, "a", "d", "after"), {
  tokens: ["b", "c", "d", "a"],
  pin: { token: "a", pinned: false },
})
assert.deepEqual(courseDrop(courses, "d", "a", "after"), {
  tokens: ["a", "d", "b", "c"],
  pin: { token: "d", pinned: true },
})
assert.equal(courseDrop(courses, "a", "b", "before"), null)
assert.equal(courseDrop(courses, "d", "c", "after"), null)
const target = { left: 100, top: 100, width: 200, height: 100 }
assert.equal(dropEdge({ x: 110, y: 120 }, target, "grid"), "before")
assert.equal(dropEdge({ x: 280, y: 120 }, target, "grid"), "after")
assert.equal(dropEdge({ x: 110, y: 220 }, target, "grid"), "after")
assert.equal(dropEdge({ x: 280, y: 90 }, target, "grid"), "before")
assert.equal(dropEdge({ x: 280, y: 120 }, target, "list"), "before")
assert.equal(dropEdge({ x: 110, y: 180 }, target, "list"), "after")
console.log("course drop ok")
