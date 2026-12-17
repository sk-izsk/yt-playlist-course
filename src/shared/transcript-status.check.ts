import assert from "node:assert/strict"
import { normalizeTranscript } from "./transcript-status"

assert.equal(normalizeTranscript("ok", { lang: "en", segments: [] }).status, "none")
assert.equal(normalizeTranscript("ok", { lang: "en", segments: [[1, "  "]] }).status, "none")
assert.equal(normalizeTranscript("ok").status, "none")
assert.equal(normalizeTranscript("error").status, "error")
assert.deepEqual(normalizeTranscript("ok", { lang: "en", segments: [[1, "text"]] }), {
  status: "ok",
  transcript: { lang: "en", segments: [[1, "text"]] },
})
console.log("transcript status ok")
