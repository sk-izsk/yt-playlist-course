import { SectionHeading } from "../common/SectionHeading"
import styles from "./home.module.css"

const STEPS = [
  {
    title: "Paste a link",
    body: "The videos become lessons, long ones are split by their chapters, and the transcripts download by themselves.",
  },
  {
    title: "Your agent writes the notes",
    body: "Claude or Codex writes notes, practice and a quiz for every lesson, through the Tubewise MCP server.",
  },
  {
    title: "Do one day at a time",
    body: "Choose 30 to 120 minutes. A wrong quiz answer takes the video back to the moment that explains it.",
  },
]

export const HowItWorks = () => (
  <section className={`container ${styles.section}`} id="how">
    <SectionHeading title="How it works" />
    <ol className={styles.steps}>
      {STEPS.map((s) => (
        <li key={s.title}>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  </section>
)
