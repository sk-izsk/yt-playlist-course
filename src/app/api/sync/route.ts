import { handle } from "@/server/http"
import { purgeTrash } from "@/server/repo/trash"
import { checkStaleCourses } from "@/server/services/sync-stale"

/**
 * Called once when the app opens: resumes transcripts and detects new videos (adds nothing).
 * Only for the owner: visitors opening the public app must not make the server hit YouTube.
 */
export const POST = () =>
  handle(async () => {
    await purgeTrash()
    return checkStaleCourses()
  })
