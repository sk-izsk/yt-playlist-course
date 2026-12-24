"use client"

import Link from "next/link"
import { useDbSource } from "@/client/hooks/useDbSource"
import { useSession } from "@/client/hooks/useSession"
import { logout } from "@/client/logout"
import { NotificationBell } from "../notifications/NotificationBell"
import { MobileMenu } from "./MobileMenu"
import { ThemeToggle } from "./ThemeToggle"
import styles from "./NavBar.module.css"

/**
 * Under the courses on wide screens. Phones: only the bell stays inline; everything else moves into the ☰ sheet.
 */
export const NavActions = () => {
  const { user, canEdit, loading } = useSession()
  const { source } = useDbSource()
  return (
    <>
      {source === "backup" && (
        <Link href="/settings" className={styles.backup}>
          <span className={styles.desktopOnly}>Local backup, read-only</span>
          <span className={styles.phoneOnly}>Backup</span>
        </Link>
      )}
      <div className={styles.actions}>
        {canEdit && (
          <Link href="/#add" className={styles.cta}>
            Add a course
          </Link>
        )}
        {!user && !loading && (
          <Link href="/login" className={styles.cta}>
            Log in
          </Link>
        )}
        {user && <NotificationBell className={`${styles.action} ${styles.bell}`} />}
        {user && (
          <Link href="/settings" className={styles.action}>
            Settings
          </Link>
        )}
        <Link href="/#courses" className={styles.action}>
          Library
        </Link>
        <Link href="/#how" className={styles.action}>
          How it works
        </Link>
        <ThemeToggle className={styles.action} />
        {user && (
          <button type="button" className={styles.action} onClick={logout}>
            Log out
          </button>
        )}
      </div>
      <MobileMenu />
    </>
  )
}
