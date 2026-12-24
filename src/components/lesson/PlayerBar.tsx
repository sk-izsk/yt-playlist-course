"use client"

import { Popover, Segmented, Switch } from "antd"
import { SHORTCUTS } from "@/client/hooks/usePlayerShortcuts"
import { SPEEDS, usePrefs } from "@/client/store/prefs"
import styles from "./deck.module.css"

const Keys = () => (
  <table className={styles.shortcuts}>
    <tbody>
      {SHORTCUTS.map(([k, what]) => (
        <tr key={k}>
          <td>
            <kbd>{k}</kbd>
          </td>
          <td>{what}</td>
        </tr>
      ))}
    </tbody>
  </table>
)

/** Speed and auto-next (remembered across lessons), theater and the shortcut list. */
export const PlayerBar = ({ onTheater }: { onTheater: () => void }) => {
  const { speed, setSpeed, autoNext, setAutoNext, theater } = usePrefs()
  return (
    <div className={styles.bar}>
      <Segmented
        value={speed}
        onChange={(v) => setSpeed(Number(v))}
        options={SPEEDS.map((s) => ({ value: s, label: `${s}×` }))}
        aria-label="Playback speed"
        className={styles.speeds}
      />
      <label className={styles.autoNext}>
        <Switch size="small" checked={autoNext} onChange={setAutoNext} />
        Auto-next
      </label>
      <Popover content={<Keys />} title="Keyboard shortcuts" trigger="click" placement="topRight">
        <button type="button" className={`${styles.textKey} ${styles.help}`}>
          Shortcuts
        </button>
      </Popover>
      <button
        type="button"
        className={`${styles.textKey} ${styles.theater}`}
        aria-pressed={theater}
        onClick={onTheater}
      >
        {theater ? "Exit theater" : "Theater"}
      </button>
    </div>
  )
}
