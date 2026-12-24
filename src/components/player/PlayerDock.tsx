"use client"

import type { RefObject } from "react"
import type { LessonDetail } from "@/shared/types"
import { MiniBar, type MiniPlayer } from "./MiniBar"
import { useDockPlace } from "./useDockPlace"
import styles from "./dock.module.css"

interface Props {
  /** Where the YouTube player is mounted. */
  screen: RefObject<HTMLDivElement | null>
  lesson: LessonDetail | null
  box: HTMLElement | null
  /** On a lesson page that is still loading: no corner player there. */
  waiting: boolean
  player: MiniPlayer
  onClose: () => void
}

/**
 * Holds the video outside the pages: an iframe that moves in the DOM reloads, so instead it is laid over the lesson
 * page's empty box, and shrinks into the corner on every other page.
 */
export const PlayerDock = ({ screen, lesson, box, waiting, player, onClose }: Props) => {
  const dock = useDockPlace(box)
  return (
    <div ref={dock} className={styles.dock} data-mini={!box} hidden={!lesson || waiting}>
      <div ref={screen} className={styles.screen} />
      {!box && lesson && <MiniBar lesson={lesson} player={player} onClose={onClose} />}
    </div>
  )
}
