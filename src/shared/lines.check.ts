// Self-check: `bunx tsx src/shared/lines.check.ts`
import assert from "node:assert/strict"
import { LINES, lineFor, pickLine } from "./lines"

const id = "a3450f88-54e6-4a03-adce-cbda5fb844e2"
assert.equal(pickLine(id, []), pickLine(id, [])) // stable for the same library
assert.equal(lineFor(LINES.length + 2), LINES[2]) // wraps

// Assigning one course at a time never repeats a colour until all are used.
const used: number[] = []
for (let i = 0; i < LINES.length; i++) {
  used.push(pickLine(`${i}f2b9c1e-8a4d-4f6e-9c1a-2b7d5e8f0a1${i}`, used))
}
assert.equal(new Set(used).size, LINES.length)
// The 8th course reuses a colour, but only one that's used once.
assert.ok(used.filter((u) => u === pickLine("x", used)).length === 1)

// White text on every colour passes WCAG AA (4.5:1).
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
for (const { name, hex } of LINES) {
  assert.ok(1.05 / (luminance(hex) + 0.05) >= 4.5, `${name} is too light for white text`)
}
console.log("lines ok")
