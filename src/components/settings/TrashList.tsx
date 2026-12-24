"use client"

import { Button } from "antd"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { api } from "@/client/api"
import styles from "./settings.module.css"

const day = (ms: number) => new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short" })

/** Deleted courses stay restorable for 7 days, then the daily cron purges them for good. */
export const TrashList = () => {
  const qc = useQueryClient()
  const trash = useQuery({ queryKey: ["trash"], queryFn: api.trash })
  const restore = useMutation({
    mutationFn: api.restoreCourse,
    onSuccess: () => qc.invalidateQueries(), // the course is back in the library too
  })

  return (
    <section className={styles.section}>
      <h2>Trash</h2>
      <p>Deleted courses stay here for 7 days with their progress and notes.</p>
      <div style={{ marginTop: 20 }}>
        {!trash.isLoading && !trash.data?.length && <p className={styles.soft}>Trash is empty.</p>}
        {trash.data?.map((c) => (
          <div key={c.token} className={styles.item}>
            <div>
              <strong>{c.title}</strong>
              <span className={styles.soft}>
                {c.channel}, deleted {day(c.deletedAt)}, gone for good on {day(c.purgeAt)}
              </span>
            </div>
            <Button
              loading={restore.isPending && restore.variables === c.token}
              onClick={() => restore.mutate(c.token)}
            >
              Restore
            </Button>
          </div>
        ))}
      </div>
    </section>
  )
}
