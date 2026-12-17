import { findCourseByYoutubeId } from "../repo/courses"
import { persistImport, type CourseMeta } from "../repo/import-course"
import { restoreCourse } from "../repo/trash"
import { fetchPlaylist, fetchVideo } from "../youtube/fetch-course"
import { parseYouTubeLink } from "../youtube/parse-url"
import { draftsFromPlaylist, draftsFromVideo } from "./build-lessons"
import { fillTranscripts } from "./transcripts"

export interface ImportResult {
  token: string
  title: string
  created: boolean
  /** Resolves when all transcripts are fetched. The API ignores it; the CLI awaits it. */
  transcripts: Promise<void>
}

const fetchMeta = async (input: string): Promise<CourseMeta> => {
  const link = parseYouTubeLink(input)
  if (link.kind === "playlist") {
    const pl = await fetchPlaylist(link.playlistId)
    if (!pl.videos.length) {
      throw new Error("That playlist is empty or private.")
    }
    return { kind: "playlist", youtubeId: link.playlistId, ...pl, drafts: draftsFromPlaylist(pl.videos) }
  }
  const { video, channel, chapters } = await fetchVideo(link.videoId)
  return {
    kind: "video",
    youtubeId: link.videoId,
    title: video.title,
    channel,
    thumbnail: video.thumbnail,
    drafts: draftsFromVideo(video, chapters),
  }
}

/** Adds a playlist or video as a course. Re-adding the same link returns the existing course. */
export const importCourse = async (input: string, opts: { recoverEmpty?: boolean } = {}): Promise<ImportResult> => {
  const link = parseYouTubeLink(input)
  const id = link.kind === "playlist" ? link.playlistId : link.videoId
  const existing = await findCourseByYoutubeId(id)
  if (existing && !opts.recoverEmpty) {
    // Re-adding a course from the trash brings it back with its progress and notes.
    if (existing.deletedAt) {
      await restoreCourse(existing.token)
    }
    return { token: existing.token, title: existing.title, created: false, transcripts: Promise.resolve() }
  }

  const { course, created } = await persistImport(await fetchMeta(input), opts.recoverEmpty)

  const transcripts = fillTranscripts(course.id).catch((e) => console.error("[import]", e))
  return { token: course.token, title: course.title, created, transcripts }
}
