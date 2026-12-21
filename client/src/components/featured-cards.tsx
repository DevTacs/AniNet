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
                                    className="group cursor-pointer">
                                    {/* Card */}
                                    <div className="relative overflow-hidden rounded-xl bg-white/5 hover:scale-105 transition">
                                        <WatchlistButton animeId={anime._id} />
                                        {/* Image */}
                                        <AnimeImage
                                            src={anime.imagePath}
                                            alt={anime.name}
                                            className="w-full h-60 object-cover"
                                        />
                                        <AnimeQuickPreview animeId={anime._id} />

                                        {/* Overlay */}
                                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                                            <span className="bg-accent px-4 py-2 rounded text-sm font-medium flex flex-row items-center">
                                                <PlayIcon className="w-4 h-4 mr-2" />
                                                <span>Watch</span>
                                            </span>
                                        </div>

                                        {/* Optional gradient bottom */}
                                        <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-black/70 to-transparent" />
                                    </div>

                                    {/* Title */}
                                    <h3 className="text-sm mt-2 line-clamp-2 text-foreground/90 group-hover:text-foreground transition">
                                        {anime.name}
                                    </h3>
                                    <Link
                                        to="/anime/community"
                                        search={{animeId: String(anime._id), animeTitle: anime.name}}
                                        onClick={(event) => event.stopPropagation()}
                                        className="mt-1 inline-flex items-center gap-1 text-xs text-accent hover:underline">
                                        <MessageCircle className="size-3" /> Discuss
                                    </Link>
                                </div>
                            ))}
                    </div>
                </div>
            )}
        </>
    )
}
