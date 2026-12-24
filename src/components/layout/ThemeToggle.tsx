"use client"

import { usePrefs } from "@/client/store/prefs"

export const ThemeToggle = ({ className }: { className: string }) => {
  const { mode, toggleMode } = usePrefs()
  const other = mode === "light" ? "Dark" : "Light"
  return (
    <button
      type="button"
      className={className}
      aria-label={`Switch to ${other.toLowerCase()} mode`}
      onClick={toggleMode}
    >
      {other} mode
    </button>
  )
}
