"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import type { PlanDay } from "@/client/lib/plan"
import { layoutRoute } from "@/client/lib/route-map"
import { humanDuration } from "@/shared/format"
import { Train } from "../common/Train"
import styles from "./route.module.css"

interface Props {
  days: PlanDay[]
  today: number
  picked: number
  onPick: (day: number) => void
}

const useWidth = () => {
  const ref = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])
  return { ref, width }
}

/** One stop per day. The solid part is behind you; the train rides to the day you pick. */
export const RouteMap = ({ days, today, picked, onPick }: Props) => {
  const { ref, width } = useWidth()
  const [all, setAll] = useState(false)
  const count = days.length
  const route = useMemo(() => {
    const short = layoutRoute(count, width, today, false)
    // A day picked in the list below may lie beyond the short map.
    return all || picked < short.first || picked >= short.end ? layoutRoute(count, width, today, true) : short
  }, [count, width, today, all, picked])
  const { first, end, stops, path } = route
  const now = stops[today - first]
  const here = stops[picked - first]

  return (
    <div ref={ref}>
      {width > 0 && now && here && (
        <div className={styles.map} style={{ height: route.height }}>
          <svg width={width} height={route.height} aria-hidden>
            <path d={path} className={`${styles.line} ${styles.ahead}`} />
            <path
              d={path}
              className={`${styles.line} ${styles.behind}`}
              style={{ strokeDasharray: `${now.at} 99999` }}
            />
          </svg>
          {days.slice(first, end).map((d, i) => (
            <button
              key={d.index}
              type="button"
              className={styles.stop}
              data-done={d.done}
              aria-pressed={d.index === picked}
              aria-label={`Day ${d.index + 1}${d.index === today ? ", today" : ""}, ${humanDuration(d.totalSec)}${d.done ? ", finished" : ""}`}
              style={{ left: stops[i].x, top: stops[i].y }}
              onClick={() => onPick(d.index)}
            >
              {d.index + 1}
            </button>
          ))}
          <svg
            viewBox="-19 -11.5 38 23"
            aria-hidden
            className={styles.train}
            style={{ offsetPath: `path("${path}")`, offsetDistance: `${here.at}px` }}
          >
            <Train />
          </svg>
        </div>
      )}
      {(end - first < count || all) && (
        <button type="button" className={styles.more} onClick={() => setAll(!all)}>
          {all ? "Show fewer days" : `Show all ${count} days`}
        </button>
      )}
    </div>
  )
}
