import { theme, type ThemeConfig } from "antd"

export type Mode = "light" | "dark"

/** Mirror of prefs.mode that the server can read, so SSR paints the saved theme (no light flash on reload). */
export const THEME_COOKIE = "tw_theme"

// Mirrors the tokens in globals.css — antd needs real values, not var() refs, to derive its palette.
const palette = {
  light: {
    paper: "#f7f9fa",
    surface: "#ffffff",
    ink: "#101826",
    soft: "#4a5565",
    primary: "#101826",
    onPrimary: "#ffffff",
    line: "#10182619",
    accent: "#2563eb",
  },
  dark: {
    paper: "#181818",
    surface: "#1f1f1f",
    ink: "#f2f4f7",
    soft: "#a3acb9",
    primary: "#f2f4f7",
    onPrimary: "#181818",
    line: "#f2f4f71f",
    accent: "#6e9bff",
  },
} as const

export const buildTheme = (mode: Mode): ThemeConfig => {
  const p = palette[mode]
  return {
    algorithm: mode === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: p.primary,
      colorLink: p.accent,
      colorInfo: p.accent,
      colorTextLightSolid: p.onPrimary,
      colorBgBase: p.paper,
      colorBgLayout: p.paper,
      colorBgContainer: p.surface,
      colorBgElevated: p.surface,
      colorTextBase: p.ink,
      colorTextSecondary: p.soft,
      colorTextDescription: p.soft,
      colorBorder: p.line,
      colorBorderSecondary: p.line,
      borderRadius: 10,
      fontFamily: "var(--font-sans), 'Helvetica Neue', Arial, sans-serif",
      fontFamilyCode: "var(--font-mono), ui-monospace, monospace",
      fontSize: 15,
      controlHeight: 40,
      motionEaseOut: "cubic-bezier(0.22, 1, 0.36, 1)",
    },
    components: {
      // Buttons are signage pills: ink fill, no glow.
      Button: {
        borderRadius: 999,
        borderRadiusLG: 999,
        borderRadiusSM: 999,
        primaryShadow: "none",
        defaultShadow: "none",
        fontWeight: 600,
      },
      Segmented: { borderRadius: 999, borderRadiusSM: 999, itemSelectedBg: p.primary, itemSelectedColor: p.onPrimary },
      Tabs: { itemSelectedColor: p.ink, inkBarColor: "var(--route-text)", titleFontSize: 15 },
      Tag: { borderRadiusSM: 999 },
      Progress: { defaultColor: p.primary },
    },
  }
}

/** Controls on the dark theater strip. Nested inside buildTheme's provider. */
export const onColorTheme: ThemeConfig = {
  token: { colorText: "#ffffff", colorBgContainer: "transparent", colorBorder: "#ffffff80" },
  components: {
    Button: {
      colorPrimary: "#ffffff",
      colorPrimaryHover: "#f0eef6",
      colorPrimaryActive: "#dcd8ea",
      primaryColor: "#101826",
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
      itemSelectedColor: "#101826",
    },
    Switch: { colorPrimary: "#c27f00", colorPrimaryHover: "#c27f00", colorTextQuaternary: "#ffffff59" },
  },
}
