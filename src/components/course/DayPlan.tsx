"use client"

import { ConfigProvider, Segmented } from "antd"
import Link from "next/link"
import { useMemo, useRef, useState } from "react"
import { dayDate, splitIntoDays, todayIndex } from "@/client/lib/plan"
import { DAILY_OPTIONS, usePrefs } from "@/client/store/prefs"
import { onColorTheme } from "@/client/theme/antd-theme"
import { humanDuration } from "@/shared/format"
import type { CourseDetail } from "@/shared/types"
import { CourseHeader } from "./CourseHeader"
import { LessonRow } from "./LessonRow"
import { NextDays } from "./NextDays"
import { RouteMap } from "./RouteMap"
import styles from "./course.module.css"

/** The course as a route with one stop a day; below it, the picked day's lessons and the days after. */
export const DayPlan = ({ course }: { course: CourseDetail }) => {
  const { dailyMinutes, setDailyMinutes } = usePrefs()
  const days = useMemo(() => splitIntoDays(course.lessons, dailyMinutes), [course.lessons, dailyMinutes])
  const today = todayIndex(days)
  const [picked, setPicked] = useState<number | null>(null)
  const list = useRef<HTMLElement>(null)

  const day = days.at(Math.min(picked ?? today, days.length - 1))
  const start = day?.lessons.find((l) => !l.completed) ?? day?.lessons[0]
  const left = days.filter((d) => !d.done).length
  const date = day && day.index > today ? dayDate(day.index - today) : null

  return (
    <>
      <section className={styles.flood}>
        <div className="container">
          <ConfigProvider theme={onColorTheme}>
            <CourseHeader course={course} />
            {day && (
              <div className={styles.plan}>
                <h2>Your plan</h2>
                <Segmented
                  value={dailyMinutes}
                  onChange={(v) => {
                    setDailyMinutes(Number(v))
                    setPicked(null)
                  }}
                  options={DAILY_OPTIONS.map((m) => ({ value: m, label: `${m} min` }))}
                  aria-label="Minutes a day"
                />
                <span>
                  {left
                    ? `${left} day${left > 1 ? "s" : ""} to go. At this pace you finish on ${dayDate(left - 1).date}.`
                    : "Every day finished."}
                </span>
              </div>
            )}
          </ConfigProvider>
          {day && <RouteMap days={days} today={today} picked={day.index} onPick={setPicked} />}
        </div>
      </section>
      {day && start && (
        <section className={`container ${styles.day}`} ref={list} aria-labelledby="day">
          <header>
            <h2 id="day">
              {day.index === today && left > 0 ? "Today, day" : "Day"} {day.index + 1}
            </h2>
            <span>
              {date && `${date.weekday} ${date.date}, `}
              {day.lessons.length} lesson{day.lessons.length > 1 ? "s" : ""}, {humanDuration(day.totalSec)}
            </span>
            <Link href={`/lessons/${start.token}`} className={styles.main}>
              {day.done ? "Watch again" : `Start day ${day.index + 1}`}
            </Link>
          </header>
          <div key={day.index} className={styles.lessons}>
            {day.lessons.map((l) => (
              <LessonRow key={l.token} lesson={l} />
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
      )}
    </>
  )
}
