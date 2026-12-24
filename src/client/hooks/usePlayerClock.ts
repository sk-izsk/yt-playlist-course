import { useEffect, useRef, useState } from "react"
import type { PlayerClock } from "./useYouTubePlayer"

const REWIND_MS = 700

/** The player's position twice a second, plus a short `rewinding` flag whenever it jumps back. */
export const usePlayerClock = (read: () => PlayerClock | null) => {
  const [clock, setClock] = useState<PlayerClock | null>(null)
  const [rewinding, setRewinding] = useState(false)
  const last = useRef(0)

  useEffect(() => {
    let stop: ReturnType<typeof setTimeout> | undefined
    const id = setInterval(() => {
      const now = read()
      // Paused: same values, so keep the old object and skip the render.
      setClock((c) => (c && now && c.time === now.time && c.playing === now.playing && c.total === now.total ? c : now))
      if (!now) {
        return
      }
      if (now.time < last.current - 2) {
        setRewinding(true)
        clearTimeout(stop)
        stop = setTimeout(() => setRewinding(false), REWIND_MS)
      }
      last.current = now.time
    }, 500)
    return () => {
      clearInterval(id)
      clearTimeout(stop)
    }
  }, [read])

  return { clock, rewinding }
}
