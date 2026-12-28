"use client"

import { Tabs } from "antd"
import { useTutorEnabled } from "@/client/hooks/useTutor"
import type { PlayerControls } from "@/client/hooks/useYouTubePlayer"
import type { LessonDetail } from "@/shared/types"
import { AskPanel } from "./AskPanel"
import { NotesPanel } from "./NotesPanel"
import { PracticePanel } from "./PracticePanel"
import { QuizPanel } from "./QuizPanel"
import { SummaryPanel } from "./SummaryPanel"
import styles from "./lesson.module.css"

export type LessonTab = "summary" | "practice" | "quiz" | "notes" | "ask"

interface Props {
  lesson: LessonDetail
  player: PlayerControls
  active: LessonTab
  onChange: (tab: LessonTab) => void
}

const count = (label: string, n: number) => (n ? `${label} (${n})` : label)

export const LessonTabs = ({ lesson, player, active, onChange }: Props) => {
  const tutor = useTutorEnabled() // the "Ask" tab exists only when the server has an API key
  const ask = { key: "ask", label: "Ask", children: <AskPanel lesson={lesson} seek={player.seek} /> }
  return (
    <Tabs
      className={styles.tabs}
      tabBarGutter={26}
      activeKey={active}
      onChange={(key) => onChange(key as LessonTab)}
      items={[
        { key: "summary", label: "Summary", children: <SummaryPanel lesson={lesson} seek={player.seek} /> },
        {
          key: "practice",
          label: count("Practice", lesson.practice.length),
          children: <PracticePanel items={lesson.practice} />,
        },
        {
          key: "quiz",
          label: count("Quiz", lesson.quiz.length),
          children: <QuizPanel items={lesson.quiz} seek={player.seek} />,
        },
        {
          key: "notes",
          label: count("My notes", lesson.notes.length),
          children: <NotesPanel lesson={lesson} player={player} />,
        },
        ...(tutor ? [ask] : []),
      ]}
    />
  )
}
