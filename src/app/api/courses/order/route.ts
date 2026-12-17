import { handle, HttpError, readJson } from "@/server/http"
import { reorderCourses } from "@/server/repo/course-order"
import { z } from "zod"

const body = z
  .object({
    tokens: z.array(z.string().uuid()).refine((tokens) => new Set(tokens).size === tokens.length),
    pin: z.object({ token: z.string().uuid(), pinned: z.boolean() }).optional(),
  })
  .refine(({ tokens, pin }) => !pin || tokens.includes(pin.token))

/** Full course order, with an optional pin change committed in the same transaction. */
export const PUT = async (req: Request) =>
  handle(async () => {
    const parsed = body.safeParse(await readJson(req))
    if (!parsed.success) {
      throw new HttpError(400, "Provide unique course ids and a valid pin change")
    }
    await reorderCourses(parsed.data.tokens, parsed.data.pin)
    return { ok: true }
  })
