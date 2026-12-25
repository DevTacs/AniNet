import {useEffect} from "react"
import {Outlet, createRootRoute} from "@tanstack/react-router"

function getSeasonalTheme(date: Date) {
    const month = date.getMonth()
    const day = date.getDate()

    // Christmas season runs from December 1 through January 1 in the visitor's local time.
    return month === 11 || (month === 0 && day === 1) ? "christmas" : "default"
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
