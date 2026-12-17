import assert from "node:assert/strict"
import { directUrl } from "../../scripts/backup-url.mjs"

const input =
  "postgresql://name-pooler.:p%40ss-pooler.@ep-test-pooler.example:5433/db%20name?sslmode=verify-full&x=a%2Fb"
const expected = input.replace("ep-test-pooler.example", "ep-test.example")
assert.equal(directUrl(input), expected)
assert.equal(directUrl(expected), expected)
assert.throws(() => directUrl("secret invalid url"), /^Error: DATABASE_URL must be a valid PostgreSQL URL$/)
assert.throws(() => directUrl("https://example.com"), /PostgreSQL URL/)
console.log("backup URL ok")
