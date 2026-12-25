import {useContext} from "react"
import baseLogoSvg from "@/assets/aninet-logo.svg?raw"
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

const eventLabels: Record<SeasonalTheme, string> = {
    default: "",
    "new-year": "NEW YEAR",
    "lunar-new-year": "LUNAR NEW YEAR",
    valentines: "VALENTINE'S",
    ramadan: "RAMADAN",
    eid: "EID",
    easter: "EASTER",
    "earth-day": "EARTH DAY",
    pride: "PRIDE",
    halloween: "HALLOWEEN",
    christmas: "CHRISTMAS",
}

const eventLogoColors: Record<SeasonalTheme, [accent: string, highlight: string]> = {
    default: ["#E50914", "#FF4B55"],
    "new-year": ["#C89B47", "#F1D89B"],
    "lunar-new-year": ["#C53C45", "#F08070"],
    valentines: ["#D45B87", "#F29DB7"],
    ramadan: ["#9382D4", "#C7B9F1"],
    eid: ["#4DA996", "#9ADCC8"],
    easter: ["#A27BC2", "#D5B2E8"],
    "earth-day": ["#4F9A74", "#9DCCA5"],
    pride: ["#B46EAA", "#D9A7D4"],
    halloween: ["#D77A45", "#F2B477"],
    christmas: ["#328966", "#79CBA0"],
}

export default function SeasonalLogo() {
    const {theme} = useContext(SeasonalThemeContext)
    const EventIcon = eventIcons[theme]
    const [accent, highlight] = eventLogoColors[theme]
    const logo = baseLogoSvg
        .replace(/#E50914/gi, accent)
        .replace(/#FF4B55/gi, highlight)
        .replace(/#FF7A82/gi, highlight)

    return (
        <span className="seasonal-logo" role="img" aria-label={theme === "default" ? "AniNet" : `AniNet ${eventLabels[theme]} theme`}>
            <img src={`data:image/svg+xml,${encodeURIComponent(logo)}`} alt="" className="h-10 w-auto" />
            {EventIcon && (
                <span className="seasonal-logo__badge">
                    <EventIcon size={14} strokeWidth={2} />
                    <span>{eventLabels[theme]}</span>
                </span>
            )}
        </span>
    )
}
