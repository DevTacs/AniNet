import {Link} from "@tanstack/react-router"
import {
    ArrowRight,
    Earth,
    Egg,
    Flower2,
    Ghost,
    Gift,
    Heart,
    Leaf,
    MoonStar,
    PartyPopper,
    Rainbow,
    Sparkles,
    Sprout,
    Star,
    Snowflake,
    TreePine,
    type LucideIcon,
} from "lucide-react"
import {useContext, type CSSProperties} from "react"
import {SeasonalThemeContext} from "@/contexts/seasonal-theme-context"
import type {SeasonalTheme} from "@/types/seasonal-theme.type"

type EventBannerContent = {
    icon: LucideIcon
    eyebrow: string
    headline: string
    description: string
    action: string
    particles: LucideIcon[]
}

const eventContent: Record<Exclude<SeasonalTheme, "default">, EventBannerContent> = {
    "new-year": {
        icon: PartyPopper,
        eyebrow: "A NEW YEAR BEGINS",
        headline: "Start a new story.",
        description: "Fresh worlds, new favorites, and another year of anime to explore.",
        action: "Explore anime",
        particles: [Sparkles, Star, PartyPopper],
    },
    "lunar-new-year": {
        icon: Gift,
        eyebrow: "LUNAR NEW YEAR",
        headline: "Gather around a good story.",
        description: "Celebrate new beginnings with worlds worth sharing.",
        action: "Find a series",
        particles: [Gift, Sparkles, Star],
    },
    valentines: {
        icon: Heart,
        eyebrow: "VALENTINE'S DAY",
        headline: "Fall for a new favorite.",
        description: "From tender moments to unforgettable love stories.",
        action: "Find your next watch",
        particles: [Heart, Heart, Sparkles],
    },
    ramadan: {
        icon: MoonStar,
        eyebrow: "RAMADAN",
        headline: "A quieter moment. A new world.",
        description: "Settle in with a story to share through the season.",
        action: "Browse anime",
        particles: [MoonStar, Star, Sparkles],
    },
    eid: {
        icon: Sparkles,
        eyebrow: "EID MUBARAK",
        headline: "Celebrate stories together.",
        description: "Make room for a little wonder with friends and family.",
        action: "Explore together",
        particles: [Sparkles, Star, Gift],
    },
    easter: {
        icon: Egg,
        eyebrow: "A FRESH SEASON",
        headline: "Find something wonderful.",
        description: "A bright new season is a good time to discover a new series.",
        action: "Discover anime",
        particles: [Egg, Flower2, Sparkles],
    },
    "earth-day": {
        icon: Earth,
        eyebrow: "EARTH DAY",
        headline: "There are worlds to protect.",
        description: "Explore stories that remind us how connected we are.",
        action: "Explore stories",
        particles: [Leaf, Sprout, Earth],
    },
    pride: {
        icon: Rainbow,
        eyebrow: "PRIDE MONTH",
        headline: "Every story belongs.",
        description: "Celebrate the people, identities, and stories that make us who we are.",
        action: "Find your next watch",
        particles: [Rainbow, Heart, Sparkles],
    },
    halloween: {
        icon: Ghost,
        eyebrow: "HALLOWEEN SEASON",
        headline: "Make room for the strange.",
        description: "Step into eerie worlds and stories that stay with you after dark.",
        action: "Explore the strange",
        particles: [Ghost, MoonStar, Sparkles],
    },
    christmas: {
        icon: TreePine,
        eyebrow: "THE HOLIDAY SEASON",
        headline: "Make it a cozy night in.",
        description: "Pick a world, get comfortable, and let the next story find you.",
        action: "Find something to watch",
        particles: [Snowflake, Gift, TreePine],
    },
}

const particlePositions = [
    [54, 18], [63, 76], [70, 15], [78, 80], [87, 22],
    [94, 68], [57, 84], [74, 48], [89, 48], [67, 38],
]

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
            <div className="seasonal-event-banner__particles" aria-hidden="true">
                {particlePositions.map(([left, top], index) => {
                    const ParticleIcon = content.particles[index % content.particles.length]
                    const style = {
                        left: `${left}%`,
                        top: `${top}%`,
                        "--particle-delay": `${-((index % 5) * 0.63)}s`,
                    } as CSSProperties

                    return <ParticleIcon className="seasonal-event-banner__particle" style={style} key={`${theme}-${index}`} strokeWidth={1.6} />
                })}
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
