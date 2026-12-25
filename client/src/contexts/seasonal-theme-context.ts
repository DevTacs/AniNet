import {createContext} from "react"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

export type ThemePreference = SeasonalTheme | "automatic"

export type SeasonalThemeContextValue = {
    theme: SeasonalTheme
    preference: ThemePreference
    setPreference: (preference: ThemePreference) => void
}

export const SeasonalThemeContext = createContext<SeasonalThemeContextValue>({
    theme: "default",
    preference: "automatic",
    setPreference: () => {},
})
