"use client"

import { Badge } from "antd"
import { useState } from "react"
import { useCourses } from "@/client/hooks/useCourses"
import { useNotificationActions, useNotifications } from "@/client/hooks/useNotifications"
import { NotificationDrawer } from "./NotificationDrawer"

/** "Alerts" in the nav: badge = unread activity + courses with new videos waiting. */
export const NotificationBell = ({ className }: { className: string }) => {
  const [open, setOpen] = useState(false)
  const { data: events = [] } = useNotifications()
  const { data: courses = [] } = useCourses()
  const { markRead } = useNotificationActions()

  const unread = events.filter((e) => !e.read).length
  const updatable = courses.filter((c) => c.availableUpdates > 0).length
  const hasError = events.some((e) => !e.read && e.kind === "error")

  const openDrawer = () => {
    setOpen(true)
    if (unread) {
      markRead.mutate()
    }
  }

  return (
    <>
      <button
        type="button"
        className={className}
        aria-label={`Alerts${unread + updatable ? ` (${unread + updatable})` : ""}`}
        onClick={openDrawer}
      >
        Alerts{" "}
        <Badge count={unread + updatable} size="small" color={hasError ? "#d61f3b" : "#17151f"} offset={[2, -2]} />
      </button>
      <NotificationDrawer open={open} onClose={() => setOpen(false)} events={events} courses={courses} />
    </>
  )
}
