"use client"

import { useState } from "react"
import { ConnectAgent } from "@/components/settings/ConnectAgent"
import { DataSource } from "@/components/settings/DataSource"
import styles from "@/components/settings/settings.module.css"
import { TrashList } from "@/components/settings/TrashList"
import { routeStyle } from "@/shared/lines"

const SECTIONS = [
  { name: "Agent and MCP", line: 4, body: <ConnectAgent /> },
  { name: "Data source", line: 1, body: <DataSource /> },
  { name: "Trash", line: 0, body: <TrashList /> },
]

const SettingsPage = () => {
  const [open, setOpen] = useState(0)
  return (
    <div className={`container ${styles.page}`}>
      <h1>Settings</h1>
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Settings">
          {SECTIONS.map((s, i) => (
            <button
              key={s.name}
              type="button"
              aria-current={i === open}
              style={routeStyle(s.line)}
              onClick={() => setOpen(i)}
            >
              {s.name}
            </button>
          ))}
        </nav>
        {SECTIONS[open].body}
      </div>
    </div>
  )
}

export default SettingsPage
