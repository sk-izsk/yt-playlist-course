"use client"

import { Button } from "antd"
import { useState, useSyncExternalStore } from "react"
import { useCopy } from "@/client/hooks/useCopy"
import { useCourses } from "@/client/hooks/useCourses"
import { agentPrompt } from "@/shared/agent-prompt"
import { AgentTokens } from "./AgentTokens"
import { NewToken } from "./NewToken"
import styles from "./settings.module.css"

const useOrigin = () =>
  useSyncExternalStore(
    () => () => {},
    () => window.location.origin,
    () => "",
  )

/** The three steps from docs/mcp.md, with this site's address and your fresh token already filled in. */
export const ConnectAgent = () => {
  const [token, setToken] = useState<string | null>(null)
  const { data: courses = [] } = useCourses()
  const origin = useOrigin()
  const copy = useCopy()
  const waiting = courses.find((c) => c.pendingNotes > 0)
  const command = `make mcp-add URL=${origin} TOKEN=${token ?? "tw_your_token"}`
  const ask = waiting ? `fill notes for course ${waiting.token}` : "fill notes for my next course"

  return (
    <section className={styles.section}>
      <h2>Connect Claude or Codex</h2>
      <p>
        Your agent writes the notes, practice and quizzes. It can read lessons, upload transcripts and save notes. It
        can never delete anything.
      </p>
      <ol className={styles.steps}>
        <li>
          <strong>Create a token</strong>
          <NewToken token={token} onToken={setToken} />
        </li>
        <li>
          <strong>Add the server, in this project&apos;s folder on your Mac</strong>
          <pre className={styles.code}>{command}</pre>
          <Button onClick={() => copy(command, "Command copied")}>Copy command</Button>
        </li>
        <li>
          <strong>Ask your agent{waiting && ` to write the notes for ${waiting.title}`}</strong>
          <Button onClick={() => copy(agentPrompt(ask), "Prompt copied")}>Copy prompt</Button>
        </li>
      </ol>
      <AgentTokens />
    </section>
  )
}
