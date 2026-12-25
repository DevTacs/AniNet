import {useEffect} from "react"
import {Outlet, createRootRoute} from "@tanstack/react-router"

type SeasonalTheme = "new-year" | "lunar-new-year" | "valentines" | "ramadan" | "eid" | "easter" | "earth-day" | "pride" | "halloween" | "christmas" | "default"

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

function applySeasonalTheme() {
    document.documentElement.dataset.seasonalTheme = getSeasonalTheme(new Date())
}

export const Route = createRootRoute({
    component: RootComponent,
})
function RootComponent() {
    useEffect(() => {
        applySeasonalTheme()

        // Recheck after each local midnight so an open tab changes theme on the event boundary.
        const updateAtMidnight = () => {
            applySeasonalTheme()
            const now = new Date()
            const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
            return window.setTimeout(updateAtMidnight, nextMidnight.getTime() - now.getTime())
        }

        let timeoutId = updateAtMidnight()
        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                window.clearTimeout(timeoutId)
                timeoutId = updateAtMidnight()
            }
        }
        document.addEventListener("visibilitychange", onVisibilityChange)

        return () => {
            window.clearTimeout(timeoutId)
            document.removeEventListener("visibilitychange", onVisibilityChange)
        }
    }, [])

    return <Outlet />
}
