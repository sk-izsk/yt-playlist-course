"use client"

import { Button } from "antd"
import { useCopy } from "@/client/hooks/useCopy"
import { agentPrompt } from "@/shared/agent-prompt"
import { displayId } from "@/shared/format"
import type { CourseDetail } from "@/shared/types"
import { ProgressBar } from "../common/ProgressBar"
import styles from "./course.module.css"

const Bar = ({ label, done, total }: { label: string; done: number; total: number }) => (
  <div className={styles.bar}>
    <span>{label}</span>
    <ProgressBar done={done} total={total} label={label} />
  </div>
)

/** Transcript + notes progress, and the prompt to hand your agent while notes are missing. */
export const CourseProgress = ({ course }: { course: CourseDetail }) => {
  const copy = useCopy()
  const total = course.lessonCount
  const fetched = course.lessons.filter((l) => l.transcriptStatus !== "pending").length
  const noted = total - course.pendingNotes
  if (fetched === total && noted === total) {
    return null
  }

  const nextUp = course.lessons.find((l) => !l.hasNotes)
  const prompt = agentPrompt(`fill notes for course ${course.token}`)

  return (
    <div className={`container ${styles.agent}`}>
      <div className={styles.bars}>
        <h2>{nextUp ? "Notes from your agent" : "Downloading transcripts"}</h2>
        {nextUp && (
          <p>
            Tapes with a blank label still need notes. Tell Claude or Codex:{" "}
            <b>Fill notes for course {displayId(course.token)}</b>
          </p>
        )}
        {fetched < total && <Bar label="Transcripts" done={fetched} total={total} />}
        <Bar label="Notes" done={noted} total={total} />
      </div>
      {nextUp && (
        <Button type="primary" onClick={() => copy(prompt, "Prompt copied")}>
          Copy prompt
        </Button>
      )}
    </div>
  )
}
