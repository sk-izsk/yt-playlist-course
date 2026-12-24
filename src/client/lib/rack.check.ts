// Self-check: `bunx tsx src/client/lib/rack.check.ts`
import assert from "node:assert/strict"
import { layoutRack } from "./rack"

const wide = layoutRack(760, 7, 2, false)
assert.equal(wide.spots.length, 7)
assert.equal(wide.spots[2].scale, 1)
assert.equal(wide.spots[2].x + wide.tape, 760) // held tape ends at the right edge
const pile = wide.spots.filter((_, i) => i !== 2)
assert.ok(pile.every((s, i) => i === 0 || s.y > pile[i - 1].y)) // the pile runs downwards in day order

// Phones: nothing sticks out sideways, and the pile starts below the held tape and its buttons.
const phone = layoutRack(358, 7, 0, true)
assert.ok(phone.spots[0].x >= 0 && phone.spots[0].x + phone.tape <= 358)
assert.ok(phone.spots[1].y + phone.tape * 0.318 > phone.tape * 0.7 + 44)

assert.equal(layoutRack(760, 3, -1, false).spots.filter((s) => s.z === 0).length, 3) // nothing picked yet
assert.equal(layoutRack(358, 1, 0, true).spots.length, 1)
console.log("rack ok")
