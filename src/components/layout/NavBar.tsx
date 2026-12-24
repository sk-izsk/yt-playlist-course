import Link from "next/link"
import { Logo } from "./Logo"
import { NavActions } from "./NavActions"
import styles from "./NavBar.module.css"
import { SideCourses } from "./SideCourses"

/** The desk: a column with your courses on wide screens, a plain top bar on phones. */
export const NavBar = () => (
  <header className={styles.desk} data-chrome>
    <Link href="/" className={styles.logo}>
      <Logo />
      Tubewise
    </Link>
    <SideCourses />
    <NavActions />
  </header>
)
