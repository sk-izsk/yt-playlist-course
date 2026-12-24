"use client"

import { Segmented } from "antd"
import Link from "next/link"
import { useMemo, useState } from "react"
import { splitIntoDays, todayIndex, WEEK } from "@/client/lib/plan"
import { DAILY_OPTIONS, usePrefs } from "@/client/store/prefs"
import type { LessonRow as Lesson } from "@/shared/types"
import { DayCard } from "./DayCard"
import { DayRack } from "./DayRack"
import { WeekSwitch } from "./WeekSwitch"
import styles from "./course.module.css"
import rack from "./rack.module.css"

const DAY_MS = 86_400_000
const finishDate = (daysLeft: number) =>
  new Date(Date.now() + (daysLeft - 1) * DAY_MS).toLocaleDateString(undefined, { day: "numeric", month: "long" })

/** The daily plan: one tape per day, a week of them at a time, with the picked day's lessons beside it. */
export const DayPlan = ({ lessons }: { lessons: Lesson[] }) => {
  const { dailyMinutes, setDailyMinutes } = usePrefs()
  const days = useMemo(() => splitIntoDays(lessons, dailyMinutes), [lessons, dailyMinutes])
  const today = todayIndex(days)
  const [picked, setPicked] = useState<number | null>(null)
  const [side, setSide] = useState(0)

  const pick = (day: number | null) => {
    setPicked(day)
    setSide(0)
  }

  const active = days[Math.min(picked ?? today, days.length - 1)]
  if (!active) {
    return null
  }
  const week = Math.floor(active.index / WEEK)
  const start = active.lessons.find((l) => !l.completed) ?? active.lessons[0]
  const left = days.filter((d) => !d.done).length

  return (
    <section aria-labelledby="plan">
      <div className={`container ${styles.planHead}`}>
        <h2 id="plan">Your plan</h2>
        <Segmented
          value={dailyMinutes}
          onChange={(v) => {
            setDailyMinutes(Number(v))
            pick(null)
          }}
          options={DAILY_OPTIONS.map((m) => ({ value: m, label: `${m} min` }))}
          aria-label="Minutes a day"
        />
        <span className={styles.muted}>
          One tape a day. {left ? `${left} to go, done by ${finishDate(left)}.` : "All of them finished."}
        </span>
      </div>
      <div className={rack.stage}>
        <div className="container">
          <WeekSwitch
            week={week}
            weeks={Math.ceil(days.length / WEEK)}
            today={today}
            picked={active.index}
            onPick={pick}
          />
          <DayRack
            key={week}
            days={days.slice(week * WEEK, (week + 1) * WEEK)}
            picked={active.index}
            today={today}
            side={side}
            onPick={(d) => d !== active.index && pick(d)}
            onSide={setSide}
          >
            <Link href={`/lessons/${start.token}`} className={rack.play}>
              Play this tape
            </Link>
            <button type="button" className={rack.ghost} onClick={() => setSide(1 - side)}>
              Turn to side {side ? "A" : "B"}
            </button>
          </DayRack>
          <DayCard day={active} isToday={active.index === today} side={side} onSide={setSide} next={days[today]} />
        </div>
      </div>
    </section>
  )
}
