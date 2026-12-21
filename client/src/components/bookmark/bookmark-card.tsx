import {Link, useNavigate} from "@tanstack/react-router"
import {MessageCircle, PlayIcon} from "lucide-react"
import AnimeImage from "@/components/anime-image"
import WatchlistButton from "@/components/watchlist-button"
import AnimeQuickPreview from "@/components/anime-quick-preview"

type AnimeDetails = {
    _id: string
    user: string
    animeId: string
    name: string
    imagePath: string
    genre: string[]
}

export default function BookmarkCard({anime}: {anime: AnimeDetails}) {
    const navigate = useNavigate()
    return (
        <div
            key={anime._id}
            onClick={() => navigate({to: `/anime/watch/${anime.animeId}`})}
            className="group cursor-pointer">
            {/* Card */}
            <div className="relative overflow-hidden rounded-xl bg-white/5 hover:scale-105 transition">
                <WatchlistButton animeId={Number(anime.animeId)} />
                {/* Image */}
                <AnimeImage
                    src={anime.imagePath}
                    alt={anime.name}
                    className="w-full h-60 object-cover"
                />
                <AnimeQuickPreview animeId={Number(anime.animeId)} />

                {/* Overlay */}
                <div className="pointer-events-none absolute inset-0 z-20 flex items-start justify-center pt-12 opacity-0 transition group-hover:opacity-100">
                    <span className="bg-accent px-4 py-2 rounded text-sm font-medium flex flex-row items-center">
                        <PlayIcon className="w-4 h-4 mr-2" />
                        <span>Watch</span>
                    </span>
                </div>

                {/* Optional gradient bottom */}
                <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-black/70 to-transparent" />
            </div>

            {/* Title */}
            <div className="mt-2 flex min-h-8 items-start justify-between gap-2">
                <h3 className="min-w-0 flex-1 line-clamp-2 text-sm text-foreground/90 transition group-hover:text-foreground">
                    {anime.name}
                </h3>
                <Link
                    to="/anime/community"
                    search={{animeId: anime.animeId, animeTitle: anime.name}}
                    onClick={(event) => event.stopPropagation()}
                    aria-label={`Discuss ${anime.name}`}
                    title={`Discuss ${anime.name}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[10px] text-foreground/70 transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent">
                    <MessageCircle className="size-3" /> Discuss
                </Link>
            </div>
        </div>
    )
}
