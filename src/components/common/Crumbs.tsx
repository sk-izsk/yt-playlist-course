import Link from "next/link"
import styles from "./crumbs.module.css"

/** Where you are: the course then the lesson. */
export const Crumbs = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav className={styles.crumbs} aria-label="Breadcrumb">
    <ol>
      {items.map((c) => (
        // A short label stays whole; the long one gives way.
        <li key={c.label} style={{ flexShrink: c.label.length > 14 ? 1 : 0 }}>
          {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </li>
      ))}
    </ol>
  </nav>
)
