import Link from "next/link"
import { routeStyle } from "@/shared/lines"
import styles from "./crumbs.module.css"

export interface Crumb {
  label: string
  href?: string
  /** A course's colour index: draws this crumb as the spine of its tape. */
  line?: number
}

/** Where you are, as tape spines standing side by side: Library, the course in its own colour, the lesson. */
export const Crumbs = ({ items }: { items: Crumb[] }) => (
  <nav className={styles.crumbs} aria-label="Breadcrumb">
    <ol>
      {items.map((c) => (
        <li
          key={c.label}
          className={styles.spine}
          data-tape={c.line !== undefined}
          style={c.line === undefined ? undefined : routeStyle(c.line)}
        >
          {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </li>
      ))}
    </ol>
  </nav>
)
