import assert from "node:assert/strict"
import { libraryCollision } from "./library-drag"

const rect = (top: number, height: number) => ({
  top,
  bottom: top + height,
  left: 0,
  right: 100,
  width: 100,
  height,
})
const input = {
  collisionRect: rect(50, 100),
  pointerCoordinates: { x: 50, y: 100 },
  droppableRects: new Map([
    ["rest", rect(0, 200)],
    ["course", rect(50, 100)],
    ["pinned", rect(-120, 100)],
  ]),
  droppableContainers: [
    { id: "rest", data: { current: { empty: false } } },
    { id: "course", data: { current: {} } },
    { id: "pinned", data: { current: { empty: true } } },
  ],
} as unknown as Parameters<typeof libraryCollision>[0]

assert.equal(libraryCollision(input)[0]?.id, "course", "A card wins over its containing section")
assert.equal(libraryCollision({ ...input, pointerCoordinates: { x: 50, y: 10 } })[0]?.id, "rest")
assert.equal(libraryCollision({ ...input, pointerCoordinates: { x: 50, y: -70 } })[0]?.id, "pinned")
assert.equal(libraryCollision({ ...input, pointerCoordinates: { x: 150, y: 100 } }).length, 0)
assert.equal(libraryCollision({ ...input, pointerCoordinates: null })[0]?.id, "course")
assert.equal(libraryCollision({ ...input, collisionRect: rect(-120, 100), pointerCoordinates: null })[0]?.id, "pinned")
console.log("library drag targets ok")
