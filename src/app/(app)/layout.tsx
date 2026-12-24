import { AutoSync } from "@/components/layout/AutoSync"
import { Footer } from "@/components/layout/Footer"
import styles from "@/components/layout/NavBar.module.css"
import { NavBar } from "@/components/layout/NavBar"
import { PlayerProvider } from "@/components/player/PlayerProvider"

// Everything behind login. /login sits outside this group, so it gets no nav and no background syncing.
const AppLayout = ({ children }: LayoutProps<"/">) => (
  <PlayerProvider>
    <AutoSync />
    <div className={styles.shell}>
      <NavBar />
      <div className={styles.page}>
        <main>{children}</main>
        <Footer />
      </div>
    </div>
  </PlayerProvider>
)

export default AppLayout
