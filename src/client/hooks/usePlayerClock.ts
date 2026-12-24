import { useEffect, useState } from "react"
import type { PlayerClock } from "./useYouTubePlayer"

/** The player's position twice a second. */
export const usePlayerClock = (read: () => PlayerClock | null) => {
  const [clock, setClock] = useState<PlayerClock | null>(null)
  useEffect(() => {
    const id = setInterval(() => {
      const now = read()
      // Paused: same values, so keep the old object and skip the render.
      setClock((c) => (c && now && c.time === now.time && c.playing === now.playing && c.total === now.total ? c : now))
    }, 500)
    return () => clearInterval(id)
  }, [read])
  return clock
}
