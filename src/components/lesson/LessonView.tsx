"use client"

import { ConfigProvider } from "antd"
import { useRouter } from "next/navigation"
import { useEffect, useMemo, useState } from "react"
import { useToggleComplete } from "@/client/hooks/useLesson"
import { usePlayerShortcuts } from "@/client/hooks/usePlayerShortcuts"
import { useTheaterToggle } from "@/client/hooks/useTheaterToggle"
import { usePrefs } from "@/client/store/prefs"
import { onColorTheme } from "@/client/theme/antd-theme"
import { routeStyle } from "@/shared/lines"
import type { LessonDetail } from "@/shared/types"
import { Crumbs } from "../common/Crumbs"
import { usePlayer } from "../player/PlayerProvider"
import { LessonHeader } from "./LessonHeader"
import { LessonList } from "./LessonList"
import { LessonTabs, type LessonTab } from "./LessonTabs"
import { PlayerBar } from "./PlayerBar"
import { PlayerKeys } from "./PlayerKeys"
import styles from "./deck.module.css"

const PLAIN = {}

/** Watch on the left, read on the right. The video itself lives in PlayerDock, laid over the empty `.video` box. */
export const LessonView = ({ lesson }: { lesson: LessonDetail }) => {
  const toggle = useToggleComplete(lesson.token, lesson.course.token)
  const router = useRouter()
  const { speed, setSpeed, theater } = usePrefs()
  const toggleTheater = useTheaterToggle()
  const { open, setBox, seek, currentTime, togglePlay, skip, jump, clock } = usePlayer()
  const [tab, setTab] = useState<LessonTab>("summary")
  const nextHref = lesson.nextToken ? `/lessons/${lesson.nextToken}` : null
  const player = useMemo(() => ({ seek, currentTime }), [seek, currentTime])

  useEffect(() => open(lesson), [open, lesson])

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
    <div className={styles.page} style={routeStyle(lesson.course.line)}>
      <div className={styles.crumbs}>
        <Crumbs
          items={[
            { label: lesson.course.title, href: `/courses/${lesson.course.token}` },
            { label: `Lesson ${lesson.position}` },
          ]}
        />
      </div>
      <div className={styles.two}>
        <section className={styles.deck} aria-label="Player">
          <div className={styles.video} ref={setBox} />
          <ConfigProvider theme={theater ? onColorTheme : PLAIN}>
            <PlayerKeys lesson={lesson} player={{ togglePlay, skip, jump, clock }} onTheater={toggleTheater} />
            <PlayerBar />
          </ConfigProvider>
          <LessonList lesson={lesson} />
        </section>
        <div className={styles.read}>
          <LessonHeader lesson={lesson} toggle={toggle} />
          <LessonTabs lesson={lesson} player={player} active={tab} onChange={setTab} />
        </div>
      </div>
    </div>
  )
}
