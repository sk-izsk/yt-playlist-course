// Self-check: `bunx tsx src/client/lib/key-moments.check.ts`
import assert from "node:assert/strict"
import { keyMoments } from "./key-moments"

const notes = `Hook without a time.
- **Later:** second [5:00](#t=300)
- **IP \`address\`**: first [1:40](#t=100) and again [6:40](#t=400)
- **Too close**: skipped [1:50](#t=110)
- No term here [8:20](#t=500)
- **No time**: skipped`

assert.deepEqual(keyMoments(notes, 0, 800), [
  { at: 100, label: "IP address" },
  { at: 300, label: "Later" },
])
// A chapter lesson: times in the notes are video time, stops are lesson time. Outside the lesson: no stop.
assert.deepEqual(keyMoments(notes, 200, 400), [{ at: 100, label: "Later" }])
assert.deepEqual(keyMoments(null, 0, 800), [])
console.log("key-moments ok")
