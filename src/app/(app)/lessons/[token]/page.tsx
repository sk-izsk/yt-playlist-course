"use client"

import { Result, Skeleton } from "antd"
import { use } from "react"
import { useLesson } from "@/client/hooks/useLesson"
import { usePrefs } from "@/client/store/prefs"
import styles from "@/components/lesson/deck.module.css"
import { LessonView } from "@/components/lesson/LessonView"

const LessonPage = ({ params, searchParams }: PageProps<"/lessons/[token]">) => {
  const { token } = use(params)
  const { tab } = use(searchParams)
  const theater = usePrefs((s) => s.theater)
  const { data: lesson, isLoading, error } = useLesson(token)

  if (lesson) {
    return <LessonView key={lesson.token} lesson={lesson} initialTab={tab === "quiz" ? "quiz" : "summary"} />
  }
  if (isLoading && theater) {
    return <div className={styles.dark} aria-busy="true" />
  }
  return (
    <div className="container" style={{ paddingBlock: 40 }}>
      {isLoading && <Skeleton.Node active style={{ width: "100%", height: 480 }} />}
      {error && <Result status="404" title="Lesson not found" subTitle={token} />}
    </div>
  )
}

export default LessonPage
