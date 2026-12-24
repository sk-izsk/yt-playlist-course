import Link from "next/link"
import styles from "./crumbs.module.css"

/** Where you are: the course (in its own colour), then the lesson. */
export const Crumbs = ({ items }: { items: { label: string; href?: string }[] }) => (
  <nav className={styles.crumbs} aria-label="Breadcrumb">
    <ol>
      {items.map((c) => (
        <li key={c.label}>
          {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
        </li>
      ))}
    </ol>
  </nav>
)
