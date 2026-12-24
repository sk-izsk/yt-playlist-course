"use client"

import { useState } from "react"
import { ConnectAgent } from "@/components/settings/ConnectAgent"
import { DataSource } from "@/components/settings/DataSource"
import styles from "@/components/settings/settings.module.css"
import { TrashList } from "@/components/settings/TrashList"

const SECTIONS = [
  { name: "Agent and MCP", body: <ConnectAgent /> },
  { name: "Data source", body: <DataSource /> },
  { name: "Trash", body: <TrashList /> },
]

const SettingsPage = () => {
  const [open, setOpen] = useState(0)
  return (
    <div className={`container ${styles.page}`}>
      <h1>Settings</h1>
      <div className={styles.layout}>
        <nav className={styles.nav} aria-label="Settings">
          {SECTIONS.map((s, i) => (
            <button key={s.name} type="button" aria-current={i === open} onClick={() => setOpen(i)}>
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
