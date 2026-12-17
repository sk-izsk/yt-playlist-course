"use client"

import { useIsMutating } from "@tanstack/react-query"
import { Spin } from "antd"
import type { ReactNode } from "react"
import { qk } from "@/client/query-keys"
import styles from "./library-save.module.css"

/** Include cache reconciliation in the busy period, so a second edit cannot race the first. */
export const LibrarySaveGate = ({ children }: { children: ReactNode }) => {
  const saving = useIsMutating({ mutationKey: qk.courseArrangement }) > 0
  return (
    <div className={styles.panel} aria-busy={saving}>
      <div inert={saving}>{children}</div>
      {saving && (
        <div className={styles.overlay}>
          <div className={styles.message} role="status">
            <Spin size="small" />
            <span>Saving course changes…</span>
          </div>
        </div>
      )}
    </div>
  )
}
