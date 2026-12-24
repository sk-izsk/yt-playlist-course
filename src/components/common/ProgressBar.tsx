import styles from "./common.module.css"

/** "9 of 126" with a bar. `label` names it for screen readers. */
export const ProgressBar = ({
  done,
  total,
  label = "Lessons finished",
}: {
  done: number
  total: number
  label?: string
}) => (
  <div className={styles.progress}>
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}>
      <i style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
    </div>
    <span className="mono">
      {done} of {total}
    </span>
  </div>
)
