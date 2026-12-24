import { useCallback } from "react"
import { flushSync } from "react-dom"
import { usePrefs } from "../store/prefs"

/** Theater on / off, with the video growing into place where the browser can animate that. */
export const useTheaterToggle = () => {
  const toggleTheater = usePrefs((s) => s.toggleTheater)
  return useCallback(() => {
    const flip = () => {
      window.scrollTo(0, 0) // first: the dock measures where the video goes while the switch renders
      flushSync(toggleTheater)
    }
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // `startViewTransition` is missing in older browsers, whatever the DOM types say.
    if (calm || document.hidden || !("startViewTransition" in document)) {
      flip()
      return
    }
    document.startViewTransition(flip)
  }, [toggleTheater])
}
