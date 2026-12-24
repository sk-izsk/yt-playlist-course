"use client"

import { Segmented } from "antd"
import { useSyncExternalStore } from "react"
import { useDbSource } from "@/client/hooks/useDbSource"
import { isLocalhost } from "@/shared/localhost"
import { BackupButton } from "./BackupButton"
import styles from "./settings.module.css"

const subscribe = () => () => {}
const localBrowser = () => isLocalhost(window.location.hostname)
const serverSnapshot = () => false

/** Live Neon vs the Mac's local mirror. The mirror is read-only: the server refuses every write while it's chosen. */
export const DataSource = () => {
  const { available, source, set } = useDbSource()
  const local = useSyncExternalStore(subscribe, localBrowser, serverSnapshot)
  return (
    <section className={styles.section}>
      <h2>Data source</h2>
      {available ? (
        <>
          <p>Choose which copy of your library you see. The local backup is read-only.</p>
          <div className={styles.row}>
            <Segmented
              value={source}
              disabled={set.isPending}
              onChange={(v) => set.mutate(v as "live" | "backup")}
              options={[
                { value: "live", label: "Neon, live" },
                { value: "backup", label: "Local backup, read-only" },
              ]}
            />
          </div>
          <h3>Backup</h3>
          <p className={styles.soft}>
            <code>make backup-install</code> refreshes the backup every 15 minutes, <code>make db-backup</code> does it
            once. If Neon is ever lost, point <code>DATABASE_URL</code> at the backup.
          </p>
          {local && <BackupButton />}
        </>
      ) : (
        <p>
          No local backup configured. Set <code>LOCAL_DATABASE_URL</code> in <code>.env.local</code> and run{" "}
          <code>make db-backup</code> (or <code>make backup-install</code> for every 15 minutes) to get a read-only copy
          here.
        </p>
      )}
    </section>
  )
}
