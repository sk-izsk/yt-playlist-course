import type { HTMLAttributes, Ref } from "react"
import { routeStyle } from "@/shared/lines"
import { TapeFace, type TapeLabel } from "./TapeFace"
import styles from "./tape.module.css"

export interface TapeProps extends TapeLabel {
  /** Shell colour index (shared/lines.ts). */
  line: number
  /** Written on the top edge, which stays visible while the tape lies in a stack. */
  spine: string
  /** Draw side B too. Only tapes that can be turned need it. */
  twoSided?: boolean
}

const Foot = ({ back }: { back?: boolean }) => (
  <span className={`${styles.f} ${styles.foot} ${back ? styles.footBack : ""}`}>
    <svg viewBox="0 0 264 54" aria-hidden="true">
      <path d="M14 0h236l14 54H0z" fill="var(--route)" />
      <path d="M14 0h236l14 54H0z" fill="#000" opacity=".1" />
      <path d="M14 1h236" stroke="#fff" strokeOpacity=".6" strokeWidth="2" />
      {[46, 92, 172, 218].map((x) => (
        <circle key={x} cx={x} cy="30" r="8.5" fill="#14152b" />
      ))}
      <rect x="118" y="22" width="28" height="16" rx="3" fill="#14152b" />
    </svg>
  </span>
)

type BodyProps = TapeProps & Omit<HTMLAttributes<HTMLSpanElement>, "color"> & { ref?: Ref<HTMLSpanElement> }

/** The cassette itself: flat faces placed in 3D by tape.module.css. Decoration only, so it is hidden from readers. */
export const TapeBody = ({
  line,
  spine,
  twoSided,
  label,
  right,
  note,
  progress,
  cover,
  className = "",
  style,
  ...rest
}: BodyProps) => {
  const face = { label, right, note, progress, cover }
  return (
    <span {...rest} className={`${styles.tape} ${className}`} style={{ ...routeStyle(line), ...style }} aria-hidden>
      <span className={`${styles.f} ${styles.front}`}>
        <TapeFace {...face} />
      </span>
      <Foot />
      {twoSided && (
        <>
          <span className={`${styles.f} ${styles.back}`}>
            <TapeFace {...face} side="B" />
          </span>
          <Foot back />
        </>
      )}
      <span className={`${styles.f} ${styles.edge} ${styles.top}`}>
        <b>{spine}</b>
        <i>{right}</i>
      </span>
      <span className={`${styles.f} ${styles.edge} ${styles.bottom}`} />
      <span className={`${styles.f} ${styles.end} ${styles.left}`} />
      <span className={`${styles.f} ${styles.end} ${styles.right}`} />
    </span>
  )
}

/** A cassette standing in its own little stage. It fills the width it is given. */
export const Tape = ({
  sceneClass = "",
  spinning,
  ...props
}: BodyProps & { sceneClass?: string; spinning?: boolean | "back" }) => (
  <span
    className={`${styles.scene} ${sceneClass} ${spinning === "back" ? styles.rewind : spinning ? styles.spin : ""}`}
  >
    <TapeBody {...props} />
  </span>
)
