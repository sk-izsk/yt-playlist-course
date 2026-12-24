import { useLayoutEffect, useRef } from "react"
import { usePrefs } from "@/client/store/prefs"

const GLIDE = { duration: 450, easing: "cubic-bezier(0.3, 0, 0.1, 1)" }

/** Keeps the dock exactly over `box`; without one, the CSS parks it in the corner. */
export const useDockPlace = (box: HTMLElement | null) => {
  const ref = useRef<HTMLDivElement>(null)
  const theater = usePrefs((s) => s.theater)
  const lastBox = useRef(box)

  useLayoutEffect(() => {
    const dock = ref.current
    if (!dock) {
      return
    }
    const before = dock.getBoundingClientRect()
    const place = () => {
      if (!box) {
        dock.removeAttribute("style")
        return
      }
      const r = box.getBoundingClientRect()
      // Beside the notes the box is sticky, so the dock is fixed to the window; elsewhere it scrolls with the page.
      // Either way it holds still by itself instead of chasing the scroll.
      const sticky = !theater && getComputedStyle(box.parentElement ?? box).position === "sticky"
      Object.assign(dock.style, {
        position: sticky ? "fixed" : "absolute",
        left: `${r.left + (sticky ? 0 : window.scrollX)}px`,
        top: `${r.top + (sticky ? 0 : window.scrollY)}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
      })
    }
    place()

    const moved = Boolean(lastBox.current) !== Boolean(box)
    lastBox.current = box
    const after = dock.getBoundingClientRect()
    if (moved && before.width && after.width && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const from = `translate(${before.left - after.left}px, ${before.top - after.top}px) scale(${before.width / after.width})`
      dock.animate([{ transform: from }, { transform: "none" }], GLIDE)
    }
    if (!box) {
      return
    }
    // The body too: a banner or a late font above the box moves it without resizing it.
    const watch = new ResizeObserver(place)
    watch.observe(box)
    watch.observe(document.body)
    window.addEventListener("scroll", place, { passive: true })
    window.addEventListener("resize", place)
    return () => {
      watch.disconnect()
      window.removeEventListener("scroll", place)
      window.removeEventListener("resize", place)
    }
  }, [box, theater])

  return ref
}
