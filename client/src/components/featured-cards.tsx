import type {AnimeDetails} from "@/types/anime.type"
import {Link, useNavigate} from "@tanstack/react-router"
import {MessageCircle, PlayIcon} from "lucide-react"
import EmptyState from "./browse/empty-state"
import AnimeImage from "./anime-image"
import WatchlistButton from "./watchlist-button"
import AnimeQuickPreview from "./anime-quick-preview"

export default function FeaturedCards({data}: {data: AnimeDetails[]}) {
    const navigate = useNavigate()

    const handleOnClick = (slug: number) =>
        navigate({to: `/anime/watch/${slug}`})

    return (
        <>
            {data.length === 0 ? (
                <EmptyState />
            ) : (
                <div className="">
                    <h2 className="text-xl font-semibold mb-6">
                        Featured Anime
                    </h2>

                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-5">
                        {data &&
                            data.map((anime) => (
                                <div
                                    key={anime._id}
                                    onClick={() => handleOnClick(anime._id)}
                                    className="group cursor-pointer seasonal-featured-card">
                                    {/* Card */}
                                    <div className="seasonal-featured-card__poster relative overflow-hidden rounded-xl bg-white/5 hover:scale-105 transition">
                                        <WatchlistButton animeId={anime._id} />
                                        {/* Image */}
                                        <AnimeImage
                                            src={anime.imagePath}
                                            alt={anime.name}
                                            className="w-full h-60 object-cover"
                                        />
                                        <AnimeQuickPreview animeId={anime._id} />

                                        {/* Optional gradient bottom */}
                                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-black/70 to-transparent" />
                                    </div>

                                    <button
                                        type="button"
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            handleOnClick(anime._id)
                                        }}
                                        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-accent/80">
                                        <PlayIcon className="size-3.5" /> Watch
                                    </button>

                                    <div className="mt-2 flex min-h-8 items-start justify-between gap-2">
                                        <h3 className="min-w-0 flex-1 line-clamp-2 text-sm text-foreground/90 transition group-hover:text-foreground">
                                            {anime.name}
                                        </h3>
                                        <Link
                                            to="/anime/community"
                                            search={{animeId: String(anime._id), animeTitle: anime.name}}
                                            onClick={(event) => event.stopPropagation()}
                                            aria-label={`Discuss ${anime.name}`}
                                            title={`Discuss ${anime.name}`}
                                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[10px] text-foreground/70 transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent">
                                            <MessageCircle className="size-3" /> Discuss
                                        </Link>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </>
    )
}
