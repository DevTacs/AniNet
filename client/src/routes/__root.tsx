import {useCallback, useEffect, useState} from "react"
import {Outlet, createRootRoute} from "@tanstack/react-router"
import SeasonalScene from "@/components/seasonal-scene"
import {SeasonalThemeContext, type ThemePreference} from "@/contexts/seasonal-theme-context"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

function calendarDate(date: Date, calendar: string) {
    try {
        const parts = new Intl.DateTimeFormat("en", {
            calendar,
            day: "numeric",
            month: "long",
        }).formatToParts(date)
        return {
            day: Number(parts.find((part) => part.type === "day")?.value),
            month: parts.find((part) => part.type === "month")?.value ?? "",
        }
    } catch {
        return undefined
    }
}

function getEasterSunday(year: number) {
    // Gregorian computus.
    const a = year % 19
    const b = Math.floor(year / 100)
    const c = year % 100
    const d = Math.floor(b / 4)
    const e = b % 4
    const f = Math.floor((b + 8) / 25)
    const g = Math.floor((b - f + 1) / 3)
    const h = (19 * a + b - d - g + 15) % 30
    const i = Math.floor(c / 4)
    const k = c % 4
    const l = (32 + 2 * e + 2 * i - h - k) % 7
    const m = Math.floor((a + 11 * h + 22 * l) / 451)
    const month = Math.floor((h + l - 7 * m + 114) / 31) - 1
    const day = ((h + l - 7 * m + 114) % 31) + 1
    return new Date(year, month, day)
}

function getSeasonalTheme(date: Date): SeasonalTheme {
    const month = date.getMonth()
    const day = date.getDate()
    const lunar = calendarDate(date, "chinese")
    const islamic = calendarDate(date, "islamic-umalqura")

    // Priority handles dates that belong to more than one event window.
    if (month === 0 && day === 1) return "new-year"
    if (lunar?.month === "First Month" && lunar.day <= 15) return "lunar-new-year"
    if (month === 1 && day >= 7 && day <= 14) return "valentines"
    if (islamic?.month === "Shawwal" && islamic.day <= 3) return "eid"
    if (islamic?.month === "Dhuʻl-Hijjah" && islamic.day >= 10 && islamic.day <= 13) return "eid"
    if (islamic?.month === "Ramadan") return "ramadan"

    const easter = getEasterSunday(date.getFullYear())
    const daysFromEaster = Math.round((date.getTime() - easter.getTime()) / 86_400_000)
    if (daysFromEaster >= -7 && daysFromEaster <= 1) return "easter"
    if (month === 3 && day >= 20 && day <= 22) return "earth-day"
    if (month === 5) return "pride"
    if (month === 9 && day >= 24) return "halloween"
    if (month === 11 || (month === 0 && day === 1)) return "christmas"
    return "default"
}

const themePreferenceKey = "aninet-theme-preference"
const validPreferences = new Set<string>([
    "automatic", "default", "new-year", "lunar-new-year", "valentines",
    "ramadan", "eid", "easter", "earth-day", "pride", "halloween", "christmas",
])

function getSavedThemePreference(): ThemePreference {
    try {
        const saved = window.localStorage.getItem(themePreferenceKey)
        return saved && validPreferences.has(saved) ? saved as ThemePreference : "automatic"
    } catch {
        return "automatic"
    }
}

const faviconMarks: Record<Exclude<SeasonalTheme, "default">, string> = {
    "new-year": '<path d="M48 31v5m0 16v5m-12-13h5m14 0h5M39.5 32.5l3.5 3.5m10 10 3.5 3.5m0-17-3.5 3.5m-10 10-3.5 3.5" stroke="{accent}" stroke-width="2.5" stroke-linecap="round"/>',
    "lunar-new-year": '<path d="M42 37h12v15H42zM40 37l8-5 8 5m-8 15v5m-5-11h10" fill="none" stroke="{accent}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>',
    valentines: '<path d="M48 55 38 45c-6-7 4-15 10-8 6-7 16 1 10 8L48 55Z" fill="{accent}"/>',
    ramadan: '<path d="M53 33a14 14 0 1 0 9 23 16 16 0 0 1-9-23Z" fill="{accent}"/>',
    eid: '<path d="m48 32 3.5 10.5L62 46l-10.5 3.5L48 60l-3.5-10.5L34 46l10.5-3.5L48 32Z" fill="{accent}"/>',
    easter: '<ellipse cx="48" cy="45" rx="9" ry="13" fill="none" stroke="{accent}" stroke-width="3"/><path d="M40 42h16m-15 7h14" stroke="{accent}" stroke-width="2.5"/>',
    "earth-day": '<circle cx="48" cy="46" r="13" fill="none" stroke="{accent}" stroke-width="3"/><path d="M38 39c5-3 7 1 10 0s5-4 9-2m-16 9c3 0 5 2 6 5s4 5 7 6" fill="none" stroke="{accent}" stroke-width="2.5" stroke-linecap="round"/>',
    pride: '<path d="M37 51a11 11 0 0 1 22 0M41 51a7 7 0 0 1 14 0M45 51a3 3 0 0 1 6 0" fill="none" stroke="{accent}" stroke-width="2.5"/>',
    halloween: '<path d="M48 37c-8 0-12 6-12 13 0 7 5 10 12 10s12-3 12-10c0-7-4-13-12-13Zm0 0v-5h7" fill="none" stroke="{accent}" stroke-width="2.5" stroke-linejoin="round"/><path d="m41 48 4 2-4 2m14-4-4 2 4 2" fill="{accent}"/>',
    christmas: '<path d="m48 32-8 12h5l-8 11h22l-8-11h5L48 32Zm-2 25h4v4h-4z" fill="{accent}"/>',
}

const themeAccents: Record<Exclude<SeasonalTheme, "default">, string> = {
    "new-year": "#fbbf24",
    "lunar-new-year": "#ef4444",
    valentines: "#ec4899",
    ramadan: "#a78bfa",
    eid: "#2dd4bf",
    easter: "#c084fc",
    "earth-day": "#4ade80",
    pride: "#c084fc",
    halloween: "#fb923c",
    christmas: "#22c55e",
}

function updateFavicon(theme: SeasonalTheme) {
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (!link) return

    if (theme === "default") {
        link.href = "/favicon.svg"
        return
    }

    const accent = themeAccents[theme]
    const mark = faviconMarks[theme].replace(/\{accent\}/g, accent)
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#0B0F19"/><path d="M10 49 26 15c1-2 4-2 5 0l6 12-5 9-4-7-9 20H10Zm22-9 5-9 9 17c.4 1-.2 2-1 2h-9l-4-10Zm-1-18 16 9c1 .5 1 1.5 0 2l-11 7-5-10 4-2-7-4 3-2Z" fill="${accent}"/><circle cx="48" cy="46" r="14" fill="#0B0F19" stroke="${accent}" stroke-width="2"/>${mark}</svg>`
    link.href = `data:image/svg+xml,${encodeURIComponent(svg)}`
}

const themeTitles: Record<SeasonalTheme, string> = {
    default: "AniNet",
    "new-year": "AniNet | New Year",
    "lunar-new-year": "AniNet | Lunar New Year",
    valentines: "AniNet | Valentine's Day",
    ramadan: "AniNet | Ramadan",
    eid: "AniNet | Eid",
    easter: "AniNet | Easter",
    "earth-day": "AniNet | Earth Day",
    pride: "AniNet | Pride Month",
    halloween: "AniNet | Halloween",
    christmas: "AniNet | Christmas",
}

const themeChromeColors: Record<SeasonalTheme, string> = {
    default: "#0b0f19",
    "new-year": "#111d36",
    "lunar-new-year": "#30101d",
    valentines: "#30152b",
    ramadan: "#141b3c",
    eid: "#103033",
    easter: "#291b35",
    "earth-day": "#103027",
    pride: "#2b1730",
    halloween: "#2c1425",
    christmas: "#0e2b21",
}

function applySeasonalTheme(theme: SeasonalTheme) {
    document.documentElement.dataset.seasonalTheme = theme
    document.title = themeTitles[theme]
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute("content", themeChromeColors[theme])
    updateFavicon(theme)
    return theme
}

export const Route = createRootRoute({
    component: RootComponent,
})
function RootComponent() {
    const [dateTheme, setDateTheme] = useState<SeasonalTheme>(() => getSeasonalTheme(new Date()))
    const [preference, setPreferenceState] = useState<ThemePreference>(getSavedThemePreference)
    const theme = preference === "automatic" ? dateTheme : preference

    const setPreference = useCallback((nextPreference: ThemePreference) => {
        setPreferenceState(nextPreference)
        try {
            window.localStorage.setItem(themePreferenceKey, nextPreference)
        } catch {
            // Keep the current-session selection if storage is unavailable.
        }
    }, [])

    useEffect(() => {
        setDateTheme(getSeasonalTheme(new Date()))

        // Recheck after each local midnight so an open tab changes theme on the event boundary.
        const scheduleMidnightUpdate = () => {
            const now = new Date()
            const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
            timeoutId = window.setTimeout(() => {
                setDateTheme(getSeasonalTheme(new Date()))
                scheduleMidnightUpdate()
            }, nextMidnight.getTime() - now.getTime())
        }

        let timeoutId = 0
        scheduleMidnightUpdate()
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                window.clearTimeout(timeoutId)
                setDateTheme(getSeasonalTheme(new Date()))
                scheduleMidnightUpdate()
            }
        }
        document.addEventListener("visibilitychange", onVisibilityChange)

        return () => {
            window.clearTimeout(timeoutId)
            document.removeEventListener("visibilitychange", onVisibilityChange)
        }
    }, [])

    useEffect(() => {
        applySeasonalTheme(theme)
    }, [theme])

    return (
        <SeasonalThemeContext.Provider value={{theme, preference, setPreference}}>
            <SeasonalScene theme={theme} />
            <Outlet />
        </SeasonalThemeContext.Provider>
    )
}
