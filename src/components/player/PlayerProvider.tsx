"use client"

import { useQueryClient } from "@tanstack/react-query"
import { App } from "antd"
import { usePathname, useRouter } from "next/navigation"
import { createContext, use, useCallback, useState, type ReactNode } from "react"
import { api } from "@/client/api"
import { useDbSource } from "@/client/hooks/useDbSource"
import { useToggleComplete } from "@/client/hooks/useLesson"
import { useSession } from "@/client/hooks/useSession"
import { useYouTubePlayer } from "@/client/hooks/useYouTubePlayer"
import { qk } from "@/client/query-keys"
import { usePrefs } from "@/client/store/prefs"
import type { LessonDetail } from "@/shared/types"
import { PlayerDock } from "./PlayerDock"

interface Player extends Omit<ReturnType<typeof useYouTubePlayer>, "ref"> {
  /** What is loaded, on whatever page you are. */
  lesson: LessonDetail | null
  open: (lesson: LessonDetail) => void
  /** The lesson page hands over the empty box the video should sit in. */
  setBox: (box: HTMLElement | null) => void
}

const PlayerContext = createContext<Player | null>(null)

export const usePlayer = () => {
  const player = use(PlayerContext)
  if (!player) {
    throw new Error("usePlayer needs <PlayerProvider>")
  }
  return player
}

const lessonInUrl = (path: string) => (path.startsWith("/lessons/") ? path.split("/")[2] : null)

/** One YouTube player for the whole app, so a playing lesson keeps playing while you look around. */
export const PlayerProvider = ({ children }: { children: ReactNode }) => {
  const [lesson, setLesson] = useState<LessonDetail | null>(null)
  const [box, setBox] = useState<HTMLElement | null>(null)
  const [playNext, setPlayNext] = useState<string | null>(null) // reached by auto-next: starts by itself
  const { speed, autoNext } = usePrefs()
  const { canEdit } = useSession()
  const { source } = useDbSource()
  const { message } = App.useApp()
  const router = useRouter()
  const path = usePathname()
  const qc = useQueryClient()
  const { mutateAsync } = useToggleComplete(lesson?.token ?? "", lesson?.course.token)

  // Finishing the video marks the lesson done, and with auto-next on, moves you along.
  const onEnded = useCallback(async () => {
    if (!lesson) {
      return
    }
    const next = autoNext ? lesson.nextToken : null
    if (canEdit && source === "live" && !lesson.completed) {
      try {
        await mutateAsync(true)
        message.success(next ? "Lesson complete. Up next…" : "Lesson complete")
      } catch {
        // The mutation's error toast explains a failed save; playback can still advance.
      }
    }
    if (!next) {
      return
    }
    setPlayNext(next)
    if (box) {
      router.push(`/lessons/${next}`)
      return
    }
    // In the corner player there is no page to move to: swap the video, unless you closed or changed it meanwhile.
    const loaded = await qc.fetchQuery({ queryKey: qk.lesson(next), queryFn: () => api.lesson(next) }).catch(() => null)
    setLesson((now) => (now?.token === lesson.token && loaded ? loaded : now))
  }, [lesson, autoNext, canEdit, source, mutateAsync, message, box, router, qc])

  const { ref, ...controls } = useYouTubePlayer({
    videoId: lesson?.videoId,
    resumeKey: lesson?.token,
    startSec: lesson?.startSec,
    endSec: lesson?.endSec,
    speed,
    autoplay: lesson?.token === playNext,
    onEnded,
  })

  // Another lesson's page stops this video; other pages keep it only while it plays.
  // Render-time reset, not an effect: the new lesson page opens its own video in an effect, and must win.
  const [lastPath, setLastPath] = useState(path)
  if (path !== lastPath) {
    setLastPath(path)
    const token = lessonInUrl(path)
    if (lesson && !(token ? lesson.token === token : controls.clock()?.playing)) {
      setLesson(null)
    }
  }

  return (
    <PlayerContext value={{ ...controls, lesson, open: setLesson, setBox }}>
      {children}
      <PlayerDock
        screen={ref}
        lesson={lesson}
        box={box}
        waiting={!box && lessonInUrl(path) !== null}
        player={controls}
        onClose={() => setLesson(null)}
      />
    </PlayerContext>
  )
}
