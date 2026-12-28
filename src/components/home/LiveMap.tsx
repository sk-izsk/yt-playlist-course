"use client"

import Link from "next/link"
import { useMemo, type CSSProperties } from "react"
import { HUBS, layoutRoutes, trunkY } from "@/client/lib/live-map"
import type { CourseSummary } from "@/shared/types"
import { Train } from "../common/Train"
import styles from "./home.module.css"

/** The hero map drawn from your library: one line per course, and a train that rides to where you are on it. */
export const LiveMap = ({ courses }: { courses: CourseSummary[] }) => {
  const routes = useMemo(() => layoutRoutes(courses), [courses])
  const n = routes.length

  return (
    <svg className={styles.map} viewBox="0 0 560 420" role="group" aria-label="Your courses, drawn as metro lines">
      {routes.map((r, i) => (
        <Link
          key={r.token}
          href={`/courses/${r.token}`}
          className={styles.mapRoute}
          aria-label={r.title}
          style={{ "--route": r.hex, "--at": r.progress, "--delay": `${i * 140}ms` } as CSSProperties}
        >
          <path d={r.d} className={styles.mapTouch} />
          <path d={r.d} pathLength={1} className={`${styles.mapLine} ${styles.mapAhead}`} />
          {r.progress > 0 && <path d={r.d} pathLength={1} className={`${styles.mapLine} ${styles.mapBehind}`} />}
          {r.stops.map((s, j) => (
            <circle key={j} cx={s.x} cy={s.y} r="6" className={styles.station} data-done={s.done} />
          ))}
          <g className={styles.train} style={{ offsetPath: `path("${r.d}")` }}>
            <Train />
          </g>
          <text x={r.label[0]} y={r.label[1]} className={styles.mapLabel}>
            {r.title}
          </text>
        </Link>
      ))}
      {/* Interchanges: the capsules where every line shares the trunk. Trains pass through them. */}
      {n > 1 &&
        HUBS.map((x) => (
          <rect
            key={x}
            x={x - 10}
            y={trunkY(0, n) - 10}
            width="20"
            height={trunkY(n - 1, n) - trunkY(0, n) + 20}
            rx="10"
            className={styles.interchange}
          />
        ))}
    </svg>
  )
}
