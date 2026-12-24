"use client"

import { useEffect } from "react"
import { usePrefs } from "@/client/store/prefs"

/**
 * Stays mounted from one lesson to the next, unlike the page itself, so theater survives "Next" and auto-next.
 * The attribute sits here so the nav does not flash back while the next lesson loads. Leaving turns the lights on.
 */
const LessonsLayout = ({ children }: LayoutProps<"/lessons">) => {
  const theater = usePrefs((s) => s.theater)
  useEffect(
    () => () => {
      usePrefs.setState({ theater: false })
    },
    [],
  )
  return <div data-theater={theater}>{children}</div>
}

export default LessonsLayout
