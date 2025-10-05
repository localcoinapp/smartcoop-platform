
"use client"

import * as React from "react"

type Theme = "theme-smart";
type Mode = "light" | "dark" | "system";

const FONT_MAP: Record<Theme, { header: string; body: string }> = {
  "theme-smart": { header: "'PT Serif', serif", body: "'Montserrat', sans-serif" },
};


type ThemeProviderState = {
  theme: Theme
  setTheme: (theme: Theme) => void
  mode: Mode
  setMode: (mode: Mode) => void
}

const initialState: ThemeProviderState = {
  theme: "theme-smart",
  setTheme: () => null,
  mode: "system",
  setMode: () => null,
}

const ThemeProviderContext = React.createContext<ThemeProviderState>(initialState)

export function ThemeProvider({
  children,
  defaultMode = "system",
  storageKey = "vite-ui-theme",
  ...props
}: {
  children: React.ReactNode
  defaultMode?: Mode
  storageKey?: string
}) {
  const theme: Theme = "theme-smart"; // Hardcode the theme
  const [mode, setMode] = React.useState<Mode>(() => {
    try {
      const stored = localStorage.getItem(storageKey)?.split(':')[1];
      return (stored as Mode) || defaultMode;
    } catch (e) {
      return defaultMode;
    }
  });


  React.useEffect(() => {
    const root = window.document.documentElement
    // Remove all possible theme classes to be safe, then add the single active one
    root.classList.remove("theme-default-eco", "theme-tropics", "theme-berlin", "theme-tropic2", "theme-andes", "theme-smart", "light", "dark")

    if (mode === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches ? "dark" : "light"
      root.classList.add(systemTheme)
    } else {
        root.classList.add(mode)
    }

    // Always add the smart theme class
    root.classList.add("theme-smart");

    // Set font CSS variables
    const selectedFonts = FONT_MAP["theme-smart"];
    root.style.setProperty('--font-header', selectedFonts.header);
    root.style.setProperty('--font-body', selectedFonts.body);

    try {
      // We only store the mode now
      localStorage.setItem(storageKey, `theme-smart:${mode}`)
    } catch (e) {
      console.error("Failed to save mode to local storage", e);
    }
  }, [mode, storageKey])

  const value = {
    theme,
    setTheme: () => {}, // No-op since theme is hardcoded
    mode,
    setMode,
  }

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  )
}

export const useTheme = () => {
  const context = React.useContext(ThemeProviderContext)

  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider")

  return context
}
