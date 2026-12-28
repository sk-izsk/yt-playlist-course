"use client"

import { Segmented } from "antd"
import { useMemo, useRef, useState } from "react"
import { dayDate, splitIntoDays, todayIndex } from "@/client/lib/plan"
import { DAILY_OPTIONS, usePrefs } from "@/client/store/prefs"
import { humanDuration } from "@/shared/format"
import type { CourseDetail } from "@/shared/types"
import { NextDays } from "./NextDays"
import { RouteMap } from "./RouteMap"
import { StationRow } from "./StationRow"
import styles from "./course.module.css"
import stations from "./stations.module.css"

/** The course as a route with one stop a day; below it, the picked day's lessons and the days after. */
export const DayPlan = ({ course }: { course: CourseDetail }) => {
  const { dailyMinutes, setDailyMinutes } = usePrefs()
  const days = useMemo(() => splitIntoDays(course.lessons, dailyMinutes), [course.lessons, dailyMinutes])
  const today = todayIndex(days)
  const [picked, setPicked] = useState<number | null>(null)
  const list = useRef<HTMLElement>(null)

  const day = days.at(Math.min(picked ?? today, days.length - 1))
  if (!day) {
    return null
  }
  const nextToken = course.lessons.find((l) => !l.completed)?.token
  const left = days.filter((d) => !d.done).length
  const date = day.index > today ? dayDate(day.index - today) : null

  return (
    <>
      <section>
        <div className={styles.planHead}>
          <h2>Your route</h2>
          <span className={styles.muted}>
            {left
              ? `${left} day${left > 1 ? "s" : ""} to go. At this pace you finish on ${dayDate(left - 1).date}.`
              : "Every day finished."}
          </span>
          <Segmented
            value={dailyMinutes}
            onChange={(v) => {
              setDailyMinutes(Number(v))
              setPicked(null)
            }}
            options={DAILY_OPTIONS.map((m) => ({ value: m, label: `${m} min` }))}
            aria-label="Minutes a day"
          />
        </div>
        <RouteMap days={days} today={today} picked={day.index} onPick={setPicked} />
      </section>
      <section className={styles.day} ref={list} aria-labelledby="day">
        <div className={styles.dayHead}>
          <h3 id="day">Day {day.index + 1}</h3>
          <span>
            {day.lessons.length} lesson{day.lessons.length > 1 ? "s" : ""}
          </span>
          <span className="mono">{humanDuration(day.totalSec)}</span>
          {date && (
            <span>
              {date.weekday}, {date.date}
            </span>
          )}
          {day.index === today && left > 0 && <span className={styles.today}>Today</span>}
        </div>
        <div key={day.index} className={stations.list}>
          {day.lessons.map((l) => (
            <StationRow
              key={l.token}
              lesson={l}
              courseToken={course.token}
              next={l.token === nextToken}
              // Ticking the day's last lesson moves "today" on; stay on the day you are looking at.
              onToggle={() => setPicked(day.index)}
            />
          ))}
        </div>
        <NextDays
          days={days.slice(day.index + 1, day.index + 7)}
          today={today}
          dailyMinutes={dailyMinutes}
          onPick={(i) => {
            setPicked(i)
            list.current?.scrollIntoView({ block: "start" })
          }}
        />
      </section>
    </>
  )
}
