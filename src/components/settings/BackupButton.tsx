"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { App, Button } from "antd"
import { api, errorMessage } from "@/client/api"
import { useSession } from "@/client/hooks/useSession"
import styles from "./settings.module.css"

const when = (ms: number | null) => (ms ? new Date(ms).toLocaleString() : "never")
const mb = (bytes: number | null) => (bytes ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : "")

/** "Back up now": dump Neon and refresh the local mirror on demand (the launchd job does it every 15 min). */
export const BackupButton = () => {
  const { message } = App.useApp()
  const { canEdit } = useSession()
  const qc = useQueryClient()
  const status = useQuery({ queryKey: ["backup"], queryFn: api.backupStatus })
  const run = useMutation({
    mutationFn: api.runBackup,
    meta: { silentError: true }, // shown below instead of the global toast
    onSuccess: (res) => {
      qc.setQueryData(["backup"], res.status)
      message.success("Backed up. The local mirror now matches Neon.")
    },
    onError: async (err) => message.error(await errorMessage(err)),
  })
  const start = useMutation({
    mutationFn: api.startLocalDatabase,
    meta: { silentError: true },
    onSuccess: () => {
      qc.invalidateQueries()
      message.success("Local database is running. You can back up now.")
    },
    onError: async (err) => message.error(await errorMessage(err)),
  })
  const s = status.data

  return (
    <div className={styles.row}>
      <Button loading={start.isPending} disabled={!canEdit || run.isPending} onClick={() => start.mutate()}>
        {start.isPending ? "Starting database…" : "Start local database"}
      </Button>
      <Button loading={run.isPending} disabled={!canEdit || start.isPending} onClick={() => run.mutate()}>
        {run.isPending ? "Backing up…" : "Back up now"}
      </Button>
      <span className={styles.soft}>
        Last backup: {when(s?.lastAt ?? null)}
        {s?.file ? `, ${mb(s.sizeBytes)}. ${s.dumps} of 14 dated dumps kept.` : ""}
      </span>
    </div>
  )
}
