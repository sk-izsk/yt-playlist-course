import Link from "next/link"
import type { CSSProperties } from "react"
import { dayDate, type PlanDay } from "@/client/lib/plan"
import { humanDuration, thumbUrl } from "@/shared/format"
import styles from "./next-days.module.css"

interface Props {
  days: PlanDay[]
  today: number
  dailyMinutes: number
  onPick: (day: number) => void
}

/** The days after the picked one. A block is as wide as its lesson is long, so a row shows how full the day is. */
export const NextDays = ({ days, today, dailyMinutes, onPick }: Props) => {
  if (!days.length) {
    return null
  }
  const span = Math.max(dailyMinutes * 60, ...days.map((d) => d.totalSec))
  return (
    <div className={styles.days} style={{ "--quarter": `${((15 * 60) / span) * 100}%` } as CSSProperties}>
      <h2>The days after</h2>
      {days.map((d) => {
        const date = dayDate(d.index - today)
        return (
          <div key={d.index} className={styles.day}>
            <button type="button" onClick={() => onPick(d.index)}>
              {d.index > today ? date.weekday : `Day ${d.index + 1}`}
              <small>{d.index > today ? date.date : d.done ? "finished" : "today"}</small>
            </button>
            <div className={styles.blocks}>
              {d.lessons.map((l) => (
                <Link
                  key={l.token}
                  href={`/lessons/${l.token}`}
                  className={styles.block}
                  data-done={l.completed}
                  title={`${l.title}, ${humanDuration(l.durationSec)}`}
                  style={{ width: `${(l.durationSec / span) * 100}%` }}
                >
                  <img src={thumbUrl(l.videoId)} alt="" loading="lazy" />
                  <span>{l.title}</span>
                </Link>
              ))}
            </div>
            <span className="mono">{humanDuration(d.totalSec)}</span>
          </div>
        )
      })}
    </div>
  )
}
