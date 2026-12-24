import { useId } from "react"
import styles from "./tape.module.css"

/** What is printed or written on a cassette. */
export interface TapeLabel {
  /** Handwritten title. Empty = a blank label (no notes yet). */
  label: string
  /** Small print at the end of the label, e.g. the running time. */
  right?: string
  note?: string
  /** 0..1 played: moves tape from the left reel to the right one. */
  progress?: number
  /** Printed over the whole label instead of the handwriting, so a course is recognisable at a glance. */
  cover?: string
}

const SCREWS = [17, 423].flatMap((x) => [17, 263].map((y) => [x, y] as const))
// Radius of a wound reel: the tape's area, not its radius, grows evenly with time.
const packed = (share: number) => Math.sqrt(676 + share * 4300)

const Reel = ({ x, share }: { x: number; share: number }) => (
  <>
    <circle cx={x} cy="138" r={packed(share).toFixed(1)} fill="#38261f" stroke="#5a4236" strokeWidth="1.5" />
    <g className={styles.hub}>
      <circle cx={x} cy="138" r="21" fill="#fff" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect
          key={a}
          x={x - 3.5}
          y="118"
          width="7"
          height="11"
          rx="1.5"
          fill="#14152b"
          transform={`rotate(${a} ${x} 138)`}
        />
      ))}
      <circle cx={x} cy="138" r="10" fill="#14152b" />
    </g>
  </>
)

const Handwriting = ({ label, right, note, side }: TapeLabel & { side: "A" | "B" }) => (
  <>
    <path d="M36 22h368a8 8 0 0 1 8 8v168a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10V30a8 8 0 0 1 8-8z" fill="#fff" />
    <path d="M28 180h384v18a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10z" fill="#14152b" />
    <circle cx="52" cy="52" r="15" fill="#14152b" />
    <path d="M78 70H396M78 88H396" stroke="#14152b" strokeOpacity=".2" strokeWidth="1.4" />
    <text x="52" y="60" textAnchor="middle" className={styles.print} fontSize="24" fill="#fff">
      {side}
    </text>
    <text x="80" y="64" className={styles.hand} fontSize={label.length > 24 ? 19 : label.length > 15 ? 23 : 29}>
      {side === "A" ? label : label && "Quiz"}
    </text>
    <text x="396" y="63" textAnchor="end" className={styles.print} fontSize="21" fill="#14152b">
      {side === "A" && right}
    </text>
    <text x="40" y="200" className={styles.print} fontSize="15" fill="#fff">
      {note}
    </text>
  </>
)

/** One side of a cassette, drawn flat. The shell takes the nearest --route. */
export const TapeFace = ({ side = "A", ...o }: TapeLabel & { side?: "A" | "B" }) => {
  const id = useId()
  const { cover, progress = 0 } = o
  const right = side === "A" ? progress : 1 - progress // the other side shows the same reels, mirrored
  return (
    <svg viewBox="0 0 440 280" aria-hidden="true">
      <rect width="440" height="280" rx="9" fill="var(--route)" />
      <rect x="6" y="6" width="428" height="268" rx="6" fill="none" stroke="#fff" strokeOpacity=".45" strokeWidth="2" />
      {SCREWS.map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="6" fill="#0000002e" />
          <circle cx={x} cy={y} r="4.6" fill="#e8e9f2" />
          <path d={`M${x - 3} ${y}h6M${x} ${y - 3}v6`} stroke="#14152b" strokeWidth="1.4" />
        </g>
      ))}
      <clipPath id={`${id}w`}>
        <rect x="106" y="100" width="228" height="76" rx="12" />
      </clipPath>
      {cover ? (
        <>
          <clipPath id={`${id}c`}>
            <rect x="32" y="20" width="376" height="196" rx="8" />
          </clipPath>
          <rect x="32" y="20" width="376" height="196" rx="8" fill="#14152b" />
          <image
            href={cover}
            x="32"
            y="20"
            width="376"
            height="196"
            preserveAspectRatio="xMidYMid slice"
            clipPath={`url(#${id}c)`}
          />
        </>
      ) : (
        <Handwriting {...o} side={side} />
      )}
      {/* On a printed label the window shrinks to the bottom edge, so the thumbnail stays readable. */}
      <g transform={cover ? "translate(108 111) scale(.51)" : undefined}>
        <rect x="101" y="95" width="238" height="86" rx="16" fill="#14152b" />
        <g clipPath={`url(#${id}w)`}>
          <rect x="106" y="100" width="228" height="76" fill="#d5dcef" />
          <Reel x={150} share={1 - right} />
          <Reel x={290} share={right} />
          <path d="M106 100h228v12L150 176h-44z" fill="#fff" opacity=".22" />
        </g>
      </g>
    </svg>
  )
}
