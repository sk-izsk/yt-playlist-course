import { Segmented } from "antd"
import type { PlanDay } from "@/client/lib/plan"
import { LessonRow } from "./LessonRow"
import styles from "./rack.module.css"

interface Props {
  day: PlanDay
  isToday: boolean
  side: number
  onSide: (side: number) => void
  /** The day you are on; its first unfinished lesson is the next one. */
  next: PlanDay
}

/** What is on the held tape: side A lists its lessons, side B their quizzes. */
export const DayCard = ({ day, isToday, side, onSide, next }: Props) => {
  const nextToken = next.lessons.find((l) => !l.completed)?.token
  return (
    <div className={styles.card}>
      <header>
        <h3>
          Day {day.index + 1}
          {isToday && ", today"}
        </h3>
        <Segmented
          value={side}
          onChange={(v) => onSide(Number(v))}
          options={[
            { value: 0, label: "Side A: lessons" },
            { value: 1, label: "Side B: quiz" },
          ]}
          aria-label="Side"
        />
      </header>
      {day.lessons.map((l) => (
        <LessonRow key={l.token} lesson={l} next={l.token === nextToken} quiz={side === 1} />
      ))}
    </div>
  )
}
