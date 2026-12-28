import type { Metadata } from "next"
import { Geist, Geist_Mono } from "next/font/google"
import { cookies } from "next/headers"
import { THEME_COOKIE } from "@/client/theme/antd-theme"
import { Providers } from "./providers"
import "./globals.css"

// One family for everything; the mono only for times, counts and ids.
const sans = Geist({ variable: "--font-sans", subsets: ["latin"] })
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Tubewise: YouTube playlists as routes you finish",
  description: "Turn YouTube videos and playlists into courses with notes, practice, quizzes and a daily plan.",
}

// ponytail: reading the cookie makes every page render per request (no static HTML); fine for a one-user app.
const RootLayout = async ({ children }: LayoutProps<"/">) => {
  const mode = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light"
  return (
    <html
      lang="en"
      className={`${sans.variable} ${mono.variable}${mode === "dark" ? " dark" : ""}`}
      suppressHydrationWarning
    >
      <body>
        <Providers serverMode={mode}>{children}</Providers>
      </body>
    </html>
  )
}

export default RootLayout
