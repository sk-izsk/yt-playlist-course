"use client"

import { Button, Popconfirm } from "antd"
import { useAgentTokens } from "@/client/hooks/useAgentTokens"
import styles from "./settings.module.css"

const day = (ms: number) =>
  new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })

/** The tokens your Mac's MCP server and CLI use for /api/agent/*. */
export const AgentTokens = () => {
  const { list, revoke } = useAgentTokens()
  return (
    <>
      <h3>Tokens</h3>
      {!list.isLoading && !list.data?.length && <p className={styles.soft}>No tokens yet.</p>}
      {list.data?.map((t) => (
        <div key={t.id} className={styles.item}>
          <div>
            <strong>{t.name}</strong>
            <span className={styles.soft}>
              Starts with {t.prefix}, created {day(t.createdAt)},{" "}
              {t.lastUsedAt ? `last used ${day(t.lastUsedAt)}` : "never used"}
            </span>
          </div>
          <Popconfirm
            title={`Revoke "${t.name}"?`}
            description="Anything using it stops working."
            onConfirm={() => revoke.mutate(t.id)}
          >
            <Button danger>Revoke</Button>
          </Popconfirm>
        </div>
      ))}
    </>
  )
}
