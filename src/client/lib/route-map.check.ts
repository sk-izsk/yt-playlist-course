// Self-check: `bunx tsx src/client/lib/route-map.check.ts`
import assert from "node:assert/strict"
import { layoutRoute } from "./route-map"

const wide = layoutRoute(64, 1050, 3, false) // 14 a row, 5 rows, 4 shown
assert.deepEqual([wide.first, wide.end], [0, 56])
assert.equal(wide.stops[13].x, wide.stops[14].x) // the turn goes straight down
assert.ok(wide.stops[15].x < wide.stops[14].x) // and the next row runs back
assert.ok(wide.stops.every((s, i) => i === 0 || s.at > wide.stops[i - 1].at))

// Far into a long course the map starts one row before today; "whole" shows everything.
const late = layoutRoute(200, 1050, 60, false)
assert.ok(late.first > 0 && late.first <= 60 && late.end > 60)
assert.equal(layoutRoute(200, 1050, 60, true).stops.length, 200)
assert.equal(layoutRoute(200, 1050, 199, false).end, 200)

// Phones: nothing sticks out sideways, and stops stay far enough apart to tap.
const phone = layoutRoute(64, 358, 3, false)
assert.ok(phone.stops.every((s) => s.x >= 22 && s.x <= 336))
assert.ok(phone.stops[1].x - phone.stops[0].x >= 44)

assert.equal(layoutRoute(1, 358, 0, false).stops.length, 1)
console.log("route-map ok")
