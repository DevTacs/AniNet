import {useContext} from "react"
import {
    Earth,
    Egg,
    Ghost,
    Gift,
    Heart,
    MoonStar,
    PartyPopper,
    Rainbow,
    Sparkles,
    TreePine,
    type LucideIcon,
} from "lucide-react"
import {SeasonalThemeContext} from "@/contexts/seasonal-theme-context"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

const eventIcons: Record<SeasonalTheme, LucideIcon | null> = {
    default: null,
    "new-year": PartyPopper,
    "lunar-new-year": Gift,
    valentines: Heart,
    ramadan: MoonStar,
    eid: Sparkles,
    easter: Egg,
    "earth-day": Earth,
    pride: Rainbow,
    halloween: Ghost,
    christmas: TreePine,
}

export default function SeasonalLogo() {
    const theme = useContext(SeasonalThemeContext)
    const EventIcon = eventIcons[theme]

    return (
        <span className="seasonal-logo" role="img" aria-label="AniNet">
            <img src="/aninet-logo.svg" alt="" className="h-10 w-auto" />
            {EventIcon && (
                <span className="seasonal-logo__badge">
                    <EventIcon size={14} strokeWidth={2} />
                </span>
            )}
        </span>
    )
}
