import type { RemoteChapter, RemoteVideo } from "../youtube/fetch-course"
import type { LessonDraft } from "../repo/lessons"

/** A video with 2+ chapters becomes one lesson per chapter; otherwise a single lesson. */
export const draftsFromVideo = (video: RemoteVideo, chapters: RemoteChapter[]): LessonDraft[] => {
  if (chapters.length < 2) {
    return [{ ...video }]
  }

  return chapters.map((ch, i) => {
    const endSec = chapters[i + 1]?.startSec ?? video.durationSec
    return {
      videoId: video.videoId,
      thumbnail: video.thumbnail,
      title: ch.title,
      startSec: ch.startSec,
      endSec,
      durationSec: Math.max(0, endSec - ch.startSec),
    }
  })
}

/** One lesson per video: a playlist can list the same video twice, and the database allows it only once per course. */
export const draftsFromPlaylist = (videos: RemoteVideo[]): LessonDraft[] => {
  const seen = new Set<string>()
  return videos.filter((v) => !seen.has(v.videoId) && seen.add(v.videoId)).map((v) => ({ ...v }))
}
