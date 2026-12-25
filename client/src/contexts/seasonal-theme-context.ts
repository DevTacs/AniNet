import {createContext} from "react"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

export const SeasonalThemeContext = createContext<SeasonalTheme>("default")
