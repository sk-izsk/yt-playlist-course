import { SectionHeading } from "../common/SectionHeading"
import { Tape } from "../tape/Tape"
import styles from "./home.module.css"

const READY = "Notes and quizzes ready"
const STEPS = [
  {
    title: "Record it",
    body: "Paste a link. The videos become lessons, long ones are split by their chapters, and the transcripts download by themselves.",
    tape: { label: "" },
  },
  {
    title: "Your agent writes the notes",
    body: "Claude or Codex writes notes, practice and a quiz for every lesson, through the Tubewise MCP server.",
    tape: { label: "Written by Claude", note: READY },
  },
  {
    title: "Play one tape a day",
    body: "Choose 30 to 120 minutes. A wrong quiz answer rewinds the video to the moment that explains it.",
    tape: { label: "Day 1", note: READY, progress: 0.6 },
  },
]

export const HowItWorks = () => (
  <section className={`container ${styles.section}`} id="how">
    <SectionHeading title="How a playlist becomes a tape" />
    <ol className={styles.steps}>
      {STEPS.map((s) => (
        <li key={s.title}>
          <Tape line={4} spine={s.tape.label || "New tape"} {...s.tape} />
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  </section>
)
