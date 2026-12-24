import { theme, type ThemeConfig } from "antd"

export type Mode = "light" | "dark"

/** Mirror of prefs.mode that the server can read, so SSR paints the saved theme (no light flash on reload). */
export const THEME_COOKIE = "tw_theme"

// Mirrors the tokens in globals.css — antd needs real values, not var() refs, to derive its palette.
const palette = {
  light: { paper: "#ffffff", surface: "#ffffff", ink: "#14152b", soft: "#565873", primary: "#2438e0", line: "#d9dae6" },
  dark: { paper: "#181a36", surface: "#20234a", ink: "#f1f1fa", soft: "#b3b5d1", primary: "#4557f0", line: "#373a63" },
} as const

/** Same as --accent: coloured text needs a lighter blue than button fills on the dark theme. */
const accent = { light: "#2438e0", dark: "#a9b4ff" } as const

export const buildTheme = (mode: Mode): ThemeConfig => {
  const p = palette[mode]
  return {
    algorithm: mode === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: p.primary,
      colorLink: accent[mode],
      colorInfo: accent[mode],
      colorTextLightSolid: "#ffffff",
      colorBgBase: p.paper,
      colorBgLayout: p.paper,
      colorBgContainer: p.surface,
      colorBgElevated: p.surface,
      colorTextBase: p.ink,
      colorTextSecondary: p.soft,
      colorTextDescription: p.soft,
      colorBorder: p.line,
      colorBorderSecondary: p.line,
      borderRadius: 4,
      borderRadiusLG: 6,
      fontFamily: "var(--font-sans), 'Helvetica Neue', Arial, sans-serif",
      fontFamilyCode: "ui-monospace, Menlo, monospace",
      fontSize: 16,
      controlHeight: 42,
      motionEaseOut: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
    components: {
      Button: {
        primaryShadow: "none",
        defaultShadow: "none",
        dangerShadow: "none",
        fontWeight: 600,
        colorPrimary: p.primary, // the dark algorithm would dull it
        colorPrimaryHover: mode === "dark" ? "#5a6af5" : "#1a2bc0",
        defaultHoverColor: p.ink,
        defaultHoverBorderColor: p.soft,
      },
      Segmented: {
        itemSelectedBg: p.ink,
        itemSelectedColor: p.paper,
        trackBg: mode === "dark" ? "#22254a" : "#f1f2fb",
      },
      Tabs: { itemColor: p.soft, itemSelectedColor: p.ink, inkBarColor: accent[mode], titleFontSizeLG: 18 },
      Progress: { defaultColor: p.primary },
    },
  }
}
