import { useState, type CSSProperties } from "react"
import { clock } from "@/shared/format"
import styles from "./deck.module.css"

interface Props {
  time: number
  total: number
  onSeek: (time: number) => void
}

export const SeekBar = ({ time, total, onSeek }: Props) => {
  // While you drag, the thumb follows your hand; the video jumps once you let go.
  const [dragged, setDragged] = useState<number | null>(null)
  const at = dragged ?? time
  const commit = () => {
    if (dragged !== null) {
      onSeek(dragged)
      setDragged(null)
    }
  }
  return (
    <div>
      <input
        type="range"
        className={styles.seek}
        min={0}
        max={Math.max(1, Math.floor(total))}
        value={Math.floor(at)}
        aria-label="Position in the video"
        aria-valuetext={`${clock(at)} of ${clock(total)}`}
        style={{ "--p": `${Math.min(100, (at / total) * 100)}%` } as CSSProperties}
        onChange={(e) => setDragged(Number(e.target.value))}
        onPointerUp={commit}
        onPointerCancel={commit}
        onKeyUp={commit}
        onBlur={commit}
      />
      <div className={`${styles.times} mono`}>
        <span>{clock(at)}</span>
        <span>{clock(total)}</span>
      </div>
    </div>
  )
}
