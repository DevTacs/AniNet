import {getAnimeByIdAsync} from "@/services/anime.service"
import {useQuery} from "@tanstack/react-query"
import {useRef, useState} from "react"

export default function AnimeQuickPreview({animeId}: {animeId: number}) {
    const [open, setOpen] = useState(false)
    const timerRef = useRef<number | null>(null)
    const longPressRef = useRef(false)
    const {data, isFetching} = useQuery({
        queryKey: ["anime-preview", animeId],
        queryFn: () => getAnimeByIdAsync(animeId),
        enabled: open,
        staleTime: 5 * 60 * 1000,
        retry: false,
    })

    const clearPressTimer = () => {
        if (timerRef.current !== null) {
            window.clearTimeout(timerRef.current)
            timerRef.current = null
        }
    }

    return (
        <div
            className={`absolute inset-0 z-[5] rounded-xl bg-gradient-to-t from-black/95 via-black/85 to-black/30 p-3 text-white transition-opacity [@media(hover:none)]:pointer-events-auto ${open ? "opacity-100" : "pointer-events-none opacity-0 group-hover:pointer-events-auto group-hover:opacity-100"}`}
            onMouseEnter={() => setOpen(true)}
            onMouseLeave={() => setOpen(false)}
            onTouchStart={() => {
                longPressRef.current = false
                clearPressTimer()
                timerRef.current = window.setTimeout(() => {
                    longPressRef.current = true
                    setOpen(true)
                }, 500)
            }}
            onTouchEnd={(event) => {
                clearPressTimer()
                if (longPressRef.current) {
                    event.preventDefault()
                    event.stopPropagation()
                    window.setTimeout(() => setOpen(false), 3500)
                }
            }}
            onTouchMove={clearPressTimer}
            onClick={(event) => {
                if (longPressRef.current) {
                    event.preventDefault()
                    event.stopPropagation()
                    longPressRef.current = false
                }
            }}>
            {open && (
                <div className="flex h-full flex-col gap-1.5 overflow-y-auto text-left text-[10px] leading-snug">
                    <div>
                        <p className="line-clamp-2 text-xs font-semibold">{data?.name}</p>
                        <p className="text-white/65">
                            {data?.premiered || "Premiere unknown"}
                            {data?.status ? ` · ${data.status}` : ""}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-1">
                        {(data?.genres ?? []).map((genre) => (
                            <span key={genre} className="rounded-full bg-white/15 px-1.5 py-0.5">
                                {genre}
                            </span>
                        ))}
                    </div>
                    <div className="space-y-0.5 text-white/75">
                        <p><strong className="text-white">Aired:</strong> {data?.aired || "Unknown"}</p>
                        <p><strong className="text-white">Studios:</strong> {data?.studios || "Unknown"}</p>
                        <p><strong className="text-white">Duration:</strong> {data?.duration || "Unknown"}</p>
                        <p><strong className="text-white">Ratings:</strong> {data?.ratingsNum ?? "Unknown"}</p>
                        <p><strong className="text-white">Episodes:</strong> {data?.epCount ?? "Unknown"}</p>
                        <p className="text-amber-300"><strong>MAL Score:</strong> {data?.malScore || "Unknown"}</p>
                    </div>
                    <div>
                        <p className="font-semibold text-white">Synopsis</p>
                        <p className="line-clamp-5 text-white/80">
                            {data?.description || (isFetching ? "Loading…" : "Unavailable.")}
                        </p>
                    </div>
                </div>
            )}
        </div>
    )
}
