import { theme, type ThemeConfig } from "antd"

export type Mode = "light" | "dark"

/** Mirror of prefs.mode that the server can read, so SSR paints the saved theme (no light flash on reload). */
export const THEME_COOKIE = "tw_theme"

// Mirrors the tokens in globals.css — antd needs real values, not var() refs, to derive its palette.
const palette = {
  light: { paper: "#ffffff", surface: "#ffffff", ink: "#17151f", soft: "#5b5769", line: "#dcd8ea", tint: "#f0eef6" },
  dark: { paper: "#1b1925", surface: "#262333", ink: "#f4f2fa", soft: "#b6b1c9", line: "#3d394f", tint: "#2a2738" },
} as const

/** Buttons: ink on paper by day, desk yellow by night. */
const fill = {
  light: { bg: "#17151f", hover: "#37334a", text: "#ffffff" },
  dark: { bg: "#ffcb45", hover: "#ffdc85", text: "#17151f" },
} as const

/** Same as --accent. */
const accent = { light: "#3a22d8", dark: "#b6adff" } as const

export const buildTheme = (mode: Mode): ThemeConfig => {
  const p = palette[mode]
  const f = fill[mode]
  return {
    algorithm: mode === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: f.bg,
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
      borderRadius: 8,
      borderRadiusLG: 8,
      fontFamily: "var(--font-sans), 'Helvetica Neue', Arial, sans-serif",
      fontFamilyCode: "ui-monospace, Menlo, monospace",
      fontSize: 16,
      controlHeight: 44,
      motionEaseOut: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
    components: {
      Button: {
        primaryShadow: "none",
        defaultShadow: "none",
        dangerShadow: "none",
        fontWeight: 600,
        colorPrimary: f.bg, // the dark algorithm would dull it
        colorPrimaryHover: f.hover,
        primaryColor: f.text,
        defaultHoverColor: p.ink,
        defaultHoverBorderColor: p.soft,
      },
      Segmented: { itemSelectedBg: p.ink, itemSelectedColor: p.paper, trackBg: p.tint },
      Tabs: { itemColor: p.soft, itemSelectedColor: p.ink, inkBarColor: p.ink },
    },
  }
}

/** Controls that sit on a course colour or on the dark theater strip. Nested inside buildTheme's provider. */
export const onColorTheme: ThemeConfig = {
  token: { colorText: "#ffffff", colorBgContainer: "transparent", colorBorder: "#ffffff80" },
  components: {
    Button: {
      colorPrimary: "#ffffff",
      colorPrimaryHover: "#f0eef6",
      colorPrimaryActive: "#dcd8ea",
      primaryColor: "#17151f",
      defaultColor: "#ffffff",
      defaultHoverColor: "#ffffff",
      defaultHoverBorderColor: "#ffffff",
      defaultHoverBg: "#ffffff24",
      defaultActiveColor: "#ffffff",
      defaultActiveBorderColor: "#ffffff",
      textTextColor: "#ffffff",
      textTextHoverColor: "#ffffff",
      textHoverBg: "#ffffff24",
    },
    Segmented: {
      trackBg: "#ffffff2e",
      itemColor: "#ffffff",
      itemHoverColor: "#ffffff",
      itemHoverBg: "#ffffff24",
      itemSelectedBg: "#ffffff",
      itemSelectedColor: "#17151f",
    },
    Switch: { colorPrimary: "#d99a00", colorPrimaryHover: "#d99a00", colorTextQuaternary: "#ffffff59" },
  },
}
