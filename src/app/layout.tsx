import type { Metadata } from "next"
import { Barlow, Barlow_Condensed, Permanent_Marker } from "next/font/google"
import { cookies } from "next/headers"
import { THEME_COOKIE } from "@/client/theme/antd-theme"
import { Providers } from "./providers"
import "./globals.css"

// Barlow reads like the small print on a cassette sleeve; the marker is only for what is "written" on a tape.
const sans = Barlow({ variable: "--font-sans", weight: ["400", "500", "600"], subsets: ["latin"] })
const display = Barlow_Condensed({ variable: "--font-display", weight: ["600", "700"], subsets: ["latin"] })
const hand = Permanent_Marker({ variable: "--font-hand", weight: "400", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Tubewise: YouTube playlists as courses you finish",
  description: "Turn YouTube videos and playlists into courses with notes, practice, quizzes and a daily plan.",
}

// ponytail: reading the cookie makes every page render per request (no static HTML); fine for a one-user app.
const RootLayout = async ({ children }: LayoutProps<"/">) => {
  const mode = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light"
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} ${hand.variable}${mode === "dark" ? " dark" : ""}`}
      suppressHydrationWarning
    >
      <body>
        <Providers serverMode={mode}>{children}</Providers>
      </body>
    </html>
  )
}

export default RootLayout
