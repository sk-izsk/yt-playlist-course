"use client"

import { useSearchParams } from "next/navigation"
import { Suspense } from "react"
import { ConnectAgent } from "@/components/settings/ConnectAgent"
import { DataSource } from "@/components/settings/DataSource"
import styles from "@/components/settings/settings.module.css"
import { TrashList } from "@/components/settings/TrashList"

const SECTIONS = [
  { id: "agent", name: "Agent and MCP", body: <ConnectAgent /> },
  { id: "data", name: "Data source", body: <DataSource /> },
  { id: "trash", name: "Trash", body: <TrashList /> },
]

// The open section lives in the URL, so it survives a reload (switching the data source reloads the page).
const Sections = () => {
  const tab = useSearchParams().get("tab")
  const open = SECTIONS.find((s) => s.id === tab) ?? SECTIONS[0]
  return (
    <div className={styles.layout}>
      <nav className={styles.nav} aria-label="Settings">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-current={s === open}
            onClick={() => window.history.replaceState(null, "", `?tab=${s.id}`)}
          >
            {s.name}
          </button>
        ))}
      </nav>
      {open.body}
    </div>
  )
}

const SettingsPage = () => (
  <div className={`container ${styles.page}`}>
    <h1>Settings</h1>
    <Suspense>
      <Sections />
    </Suspense>
  </div>
)

export default SettingsPage
