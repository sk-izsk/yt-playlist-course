"use client"

import { App } from "antd"
import { useRouter } from "next/navigation"
import { useCallback, useEffect, useMemo, useState } from "react"
import { useCourse } from "@/client/hooks/useCourse"
import { useToggleComplete } from "@/client/hooks/useLesson"
import { usePlayerShortcuts } from "@/client/hooks/usePlayerShortcuts"
import { useTheaterToggle } from "@/client/hooks/useTheaterToggle"
import { useYouTubePlayer } from "@/client/hooks/useYouTubePlayer"
import { splitIntoDays } from "@/client/lib/plan"
import { usePrefs } from "@/client/store/prefs"
import { useSession } from "@/client/hooks/useSession"
import { useDbSource } from "@/client/hooks/useDbSource"
import { routeStyle } from "@/shared/lines"
import type { LessonDetail } from "@/shared/types"
import { Crumbs } from "../common/Crumbs"
import { LessonHeader } from "./LessonHeader"
import { LessonSidebar } from "./LessonSidebar"
import { LessonTabs, type LessonTab } from "./LessonTabs"
import { PlayerBar } from "./PlayerBar"
import { TapeDeck } from "./TapeDeck"
import styles from "./deck.module.css"

// The page remounts per lesson, so "the last one ended by itself" is remembered out here.
let playNext = false

export const LessonView = ({ lesson, initialTab }: { lesson: LessonDetail; initialTab: LessonTab }) => {
  const toggle = useToggleComplete(lesson.token, lesson.course.token)
  const { message } = App.useApp()
  const router = useRouter()
  const { speed, setSpeed, autoNext, theater, dailyMinutes } = usePrefs()
  const toggleTheater = useTheaterToggle()
  const { mutateAsync } = toggle
  const { canEdit } = useSession()
  const { source } = useDbSource()
  const [tab, setTab] = useState(initialTab)
  const [autoplay] = useState(() => playNext)
  useEffect(() => {
    playNext = false
  }, [])
  const { data: course } = useCourse(lesson.course.token)
  const days = useMemo(() => (course ? splitIntoDays(course.lessons, dailyMinutes) : []), [course, dailyMinutes])
  const day = days.find((d) => d.lessons.some((l) => l.token === lesson.token))?.index
  const nextHref = lesson.nextToken ? `/lessons/${lesson.nextToken}` : null

  // Finishing the video marks the lesson done, and with auto-next on, moves you along.
  const onEnded = useCallback(async () => {
    if (canEdit && source === "live" && !lesson.completed) {
      try {
        await mutateAsync(true)
        message.success(autoNext && nextHref ? "Lesson complete. Up next…" : "Lesson complete")
      } catch {
        // The mutation's error toast explains a failed save; playback can still advance.
      }
    }
    if (autoNext && nextHref) {
      playNext = true
      router.push(nextHref)
    }
  }, [canEdit, source, lesson.completed, mutateAsync, message, autoNext, nextHref, router])

  const { ref, seek, currentTime, togglePlay, skip, jump, clock } = useYouTubePlayer({
    videoId: lesson.videoId,
    resumeKey: lesson.token,
    startSec: lesson.startSec,
    endSec: lesson.endSec,
    speed,
    autoplay,
    onEnded,
  })
  const player = useMemo(() => ({ seek, currentTime }), [seek, currentTime])

  usePlayerShortcuts({
    togglePlay,
    skip,
    speed,
    setSpeed,
    theater,
    toggleTheater,
    next: nextHref ? () => router.push(nextHref) : null,
  })

  return (
    <div style={routeStyle(lesson.course.line)}>
      <div className={`container ${styles.crumbs}`}>
        <Crumbs
          items={[
            { label: "Library", href: "/#courses" },
            { label: lesson.course.title, href: `/courses/${lesson.course.token}`, line: lesson.course.line },
            { label: `Lesson ${lesson.position}` },
          ]}
        />
      </div>
      <section className={styles.deck} aria-label="Player">
        <div className={styles.inner}>
          <div className={styles.screen}>
            <div className={styles.video} ref={ref} />
            <LessonSidebar lesson={lesson} days={days} hidden={theater} />
          </div>
          <TapeDeck
            lesson={lesson}
            day={day}
            player={{ togglePlay, skip, jump, clock }}
            side={tab === "quiz" || tab === "practice" ? 1 : 0}
            onSide={(side) => setTab(side ? "quiz" : "summary")}
          />
          <PlayerBar onTheater={toggleTheater} />
        </div>
      </section>
      <div className="container">
        <LessonHeader lesson={lesson} toggle={toggle} />
        <LessonTabs lesson={lesson} player={player} active={tab} onChange={setTab} />
      </div>
    </div>
  )
}
