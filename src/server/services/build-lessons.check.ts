// Self-check: `bunx tsx src/server/services/build-lessons.check.ts`
import assert from "node:assert/strict"
import { draftsFromPlaylist } from "./build-lessons"

const video = (videoId: string, title: string) => ({ videoId, title, durationSec: 60, thumbnail: "" })
const drafts = draftsFromPlaylist([video("a", "first"), video("b", "second"), video("a", "again")])
assert.deepEqual(
  drafts.map((d) => d.title),
  ["first", "second"], // the first one keeps its place
)
console.log("build lessons ok")
