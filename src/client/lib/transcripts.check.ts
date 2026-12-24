// Self-check: `bunx tsx src/client/lib/transcripts.check.ts`
import assert from "node:assert/strict"
import { transcriptPoll } from "./transcripts"

assert.equal(transcriptPoll(true, true), 3000)
assert.equal(transcriptPoll(false, true), false) // all loaded
assert.equal(transcriptPoll(true, false), false) // live site: never poll
assert.equal(transcriptPoll(true), 3000) // without ON_VERCEL (this Mac) progress stays live
console.log("transcripts ok")
