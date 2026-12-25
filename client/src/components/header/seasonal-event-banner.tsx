import {Link} from "@tanstack/react-router"
import {
    ArrowRight,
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
import {useContext} from "react"
import {SeasonalThemeContext} from "@/contexts/seasonal-theme-context"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

type EventBannerContent = {
    icon: LucideIcon
    eyebrow: string
    headline: string
    description: string
    action: string
}

const eventContent: Record<Exclude<SeasonalTheme, "default">, EventBannerContent> = {
    "new-year": {
        icon: PartyPopper,
        eyebrow: "A NEW YEAR BEGINS",
        headline: "Start a new story.",
        description: "Fresh worlds, new favorites, and another year of anime to explore.",
        action: "Explore anime",
    },
    "lunar-new-year": {
        icon: Gift,
        eyebrow: "LUNAR NEW YEAR",
        headline: "Gather around a good story.",
        description: "Celebrate new beginnings with worlds worth sharing.",
        action: "Find a series",
    },
    valentines: {
        icon: Heart,
        eyebrow: "VALENTINE'S DAY",
        headline: "Fall for a new favorite.",
        description: "From tender moments to unforgettable love stories.",
        action: "Find your next watch",
    },
    ramadan: {
        icon: MoonStar,
        eyebrow: "RAMADAN",
        headline: "A quieter moment. A new world.",
        description: "Settle in with a story to share through the season.",
        action: "Browse anime",
    },
    eid: {
        icon: Sparkles,
        eyebrow: "EID MUBARAK",
        headline: "Celebrate stories together.",
        description: "Make room for a little wonder with friends and family.",
        action: "Explore together",
    },
    easter: {
        icon: Egg,
        eyebrow: "A FRESH SEASON",
        headline: "Find something wonderful.",
        description: "A bright new season is a good time to discover a new series.",
        action: "Discover anime",
    },
    "earth-day": {
        icon: Earth,
        eyebrow: "EARTH DAY",
        headline: "There are worlds to protect.",
        description: "Explore stories that remind us how connected we are.",
        action: "Explore stories",
    },
    pride: {
        icon: Rainbow,
        eyebrow: "PRIDE MONTH",
        headline: "Every story belongs.",
        description: "Celebrate the people, identities, and stories that make us who we are.",
        action: "Find your next watch",
    },
    halloween: {
        icon: Ghost,
        eyebrow: "HALLOWEEN SEASON",
        headline: "Make room for the strange.",
        description: "Step into eerie worlds and stories that stay with you after dark.",
        action: "Explore the strange",
    },
    christmas: {
        icon: TreePine,
        eyebrow: "THE HOLIDAY SEASON",
        headline: "Make it a cozy night in.",
        description: "Pick a world, get comfortable, and let the next story find you.",
        action: "Find something to watch",
    },
}

export default function SeasonalEventBanner() {
    const {theme} = useContext(SeasonalThemeContext)
    if (theme === "default") return null

    const content = eventContent[theme]
    const EventIcon = content.icon

    return (
        <section className="seasonal-event-banner" data-event={theme} aria-label={content.eyebrow}>
            <div className="seasonal-event-banner__copy">
                <span className="seasonal-event-banner__eyebrow">
                    <span className="seasonal-event-banner__eyebrow-rule" />
                    {content.eyebrow}
                </span>
                <h1>{content.headline}</h1>
                <p>{content.description}</p>
                <Link to="/anime/browse" className="seasonal-event-banner__action">
                    {content.action}
                    <ArrowRight size={15} />
                </Link>
            </div>
            <div className="seasonal-event-banner__art" aria-hidden="true">
                <span className="seasonal-event-banner__art-orbit seasonal-event-banner__art-orbit--outer" />
                <span className="seasonal-event-banner__art-orbit seasonal-event-banner__art-orbit--inner" />
                <EventIcon className="seasonal-event-banner__art-icon" strokeWidth={1.1} />
                <Sparkles className="seasonal-event-banner__spark seasonal-event-banner__spark--one" size={20} />
                <Sparkles className="seasonal-event-banner__spark seasonal-event-banner__spark--two" size={13} />
            </div>
        </section>
    )
}
