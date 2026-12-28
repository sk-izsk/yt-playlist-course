import { useState, type CSSProperties } from "react"
import type { KeyMoment } from "@/client/lib/key-moments"
import { clock } from "@/shared/format"
import styles from "./seek.module.css"

interface Props {
  time: number
  total: number
  stops: KeyMoment[]
  onSeek: (time: number) => void
}

/** The video as a line: the train is where you are, the stops are the moments your notes point at. */
export const SeekBar = ({ time, total, stops, onSeek }: Props) => {
  // While you drag, the train follows your hand; the video jumps once you let go.
  const [dragged, setDragged] = useState<number | null>(null)
  const at = dragged ?? time
  const part = (sec: number) => ({ "--p": total ? Math.min(1, sec / total) : 0 }) as CSSProperties
  const commit = () => {
    if (dragged !== null) {
      onSeek(dragged)
      setDragged(null)
    }
  }
  return (
    <div className={styles.line}>
      <input
        type="range"
        className={styles.seek}
        min={0}
        max={Math.max(1, Math.floor(total))}
        value={Math.floor(at)}
        aria-label="Position in the video"
        aria-valuetext={`${clock(at)} of ${clock(total)}`}
        style={part(at)}
        onChange={(e) => setDragged(Number(e.target.value))}
        onPointerUp={commit}
        onPointerCancel={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
      {stops.map((s) => (
        <button
          key={s.at}
          type="button"
          className={styles.stop}
          data-passed={s.at <= at}
          style={part(s.at)}
          title={`${s.label}, ${clock(s.at)}`}
          aria-label={`Go to ${s.label}, ${clock(s.at)}`}
          onClick={() => onSeek(s.at)}
        >
          <span>{s.label}</span>
        </button>
      ))}
      <div className={`${styles.times} mono`}>
        <span>{clock(at)}</span>
        <span>{clock(total)}</span>
      </div>
    </div>
  )
}
