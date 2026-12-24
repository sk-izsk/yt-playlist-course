import { LoadingOutlined } from "@ant-design/icons"
import { serverFetchesTranscripts } from "@/client/lib/transcripts"
import { humanDuration } from "@/shared/format"
import type { CourseSummary } from "@/shared/types"
import styles from "./library.module.css"

/** Channel, running time, and whatever still needs attention. Shared by the grid and the list. */
export const CourseFacts = ({ course: c }: { course: CourseSummary }) => (
  <span className={styles.rowMeta}>
    <span>{c.channel}</span>
    <span className="mono">{humanDuration(c.totalSec)}</span>
    {c.transcriptsPending > 0 ? (
      <span className={styles.transcripts}>
        {serverFetchesTranscripts && <LoadingOutlined title="Downloading in the background" />} Transcripts{" "}
        {c.lessonCount - c.transcriptsPending} of {c.lessonCount}
      </span>
    ) : (
      c.pendingNotes > 0 && (
        <span>
          Notes {c.lessonCount - c.pendingNotes} of {c.lessonCount}
        </span>
      )
    )}
    {c.newCount > 0 && <span className={styles.newPill}>{c.newCount} unseen</span>}
  </span>
)
