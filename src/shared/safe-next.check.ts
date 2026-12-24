import assert from "node:assert/strict"
import { safeNext } from "./safe-next"

const home = "https://app.example"
assert.equal(safeNext(null, home), "/")
assert.equal(safeNext("/settings?a=1#b", home), "/settings?a=1#b")
for (const bad of [
  "//evil.com",
  "/\\evil.com",
  "/\t/evil.com",
  "https://evil.com",
  "javascript:alert(1)",
  "http://[",
]) {
  assert.equal(safeNext(bad, home), "/", bad)
}
// "/.//evil.com" resolves on this site but its path starts with "//", which would leave it on the next hop.
assert.equal(safeNext("/.//evil.com", home), "/")
console.log("safe-next ok")
