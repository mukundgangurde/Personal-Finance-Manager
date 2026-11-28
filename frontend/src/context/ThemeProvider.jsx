import { useCallback, useEffect, useMemo, useState } from "react"
import ThemeContext from "./ThemeContext"

const THEME_STORAGE_KEY = "pfm-theme"

const getSavedTheme = () => {
  const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY)
  return savedTheme === "light" || savedTheme === "dark" ? savedTheme : null
}

const getInitialTheme = () => {
  const savedTheme = getSavedTheme()
  if (savedTheme) return savedTheme
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [followsSystem, setFollowsSystem] = useState(() => getSavedTheme() === null)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (!followsSystem) return undefined

    const preference = window.matchMedia("(prefers-color-scheme: dark)")
    const updateTheme = (event) => setTheme(event.matches ? "dark" : "light")
    preference.addEventListener("change", updateTheme)
    return () => preference.removeEventListener("change", updateTheme)
  }, [followsSystem])

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === "dark" ? "light" : "dark"
    window.localStorage.setItem(THEME_STORAGE_KEY, nextTheme)
    setFollowsSystem(false)
    setTheme(nextTheme)
  }, [theme])

  const value = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}
