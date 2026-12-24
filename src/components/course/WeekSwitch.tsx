import { WEEK } from "@/client/lib/plan"
import styles from "./rack.module.css"

interface Props {
  week: number
  weeks: number
  today: number
  picked: number
  onPick: (day: number) => void
}

/** Long courses run for months: step a week at a time or jump to any of them. */
export const WeekSwitch = ({ week, weeks, today, picked, onPick }: Props) => {
  const thisWeek = Math.floor(today / WEEK)
  const go = (w: number) => onPick(w === thisWeek ? today : w * WEEK)
  if (weeks < 2) {
    return null
  }
  return (
    <div className={styles.weeks}>
      <button type="button" className={styles.ghost} disabled={!week} onClick={() => go(week - 1)}>
        Previous
      </button>
      <select aria-label="Week" value={week} onChange={(e) => go(Number(e.target.value))}>
        {Array.from({ length: weeks }, (_, i) => (
          <option key={i} value={i}>
            Week {i + 1} of {weeks}
          </option>
        ))}
      </select>
      <button type="button" className={styles.ghost} disabled={week === weeks - 1} onClick={() => go(week + 1)}>
        Next
      </button>
      {picked !== today && (
        <button type="button" className={styles.ghost} onClick={() => onPick(today)}>
          <span className={styles.wide}>Back to&nbsp;</span>today
        </button>
      )}
    </div>
  )
}
