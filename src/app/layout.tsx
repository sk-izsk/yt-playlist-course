import type { Metadata } from "next"
import { Schibsted_Grotesk } from "next/font/google"
import { cookies } from "next/headers"
import { THEME_COOKIE } from "@/client/theme/antd-theme"
import { Providers } from "./providers"
import "./globals.css"

const sans = Schibsted_Grotesk({ variable: "--font-sans", subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Tubewise: YouTube playlists as courses you finish",
  description: "Turn YouTube videos and playlists into courses with notes, practice, quizzes and a daily plan.",
}

// ponytail: reading the cookie makes every page render per request (no static HTML); fine for a one-user app.
const RootLayout = async ({ children }: LayoutProps<"/">) => {
  const mode = (await cookies()).get(THEME_COOKIE)?.value === "dark" ? "dark" : "light"
  return (
    <html lang="en" className={`${sans.variable}${mode === "dark" ? " dark" : ""}`} suppressHydrationWarning>
      <body>
        <Providers serverMode={mode}>{children}</Providers>
      </body>
    </html>
  )
}

export default RootLayout
