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
                <div className="flex h-full flex-col justify-end gap-1.5 text-left text-[11px] leading-snug">
                    <p className="line-clamp-4 text-white/90">
                        {data?.description || (isFetching ? "Loading synopsis…" : "Synopsis unavailable.")}
                    </p>
                    <p className="font-semibold text-amber-300">
                        ★ {data?.malScore || "N/A"} <span className="text-white/60">· {data?.epCount ?? "—"} episodes</span>
                    </p>
                    <div className="flex flex-wrap gap-1">
                        {(data?.genres ?? []).slice(0, 3).map((genre) => (
                            <span key={genre} className="rounded-full bg-white/15 px-1.5 py-0.5">
                                {genre}
                            </span>
                        ))}
                    </div>
                    <span className="mt-1 text-[9px] text-white/50">Long press to preview · release to dismiss</span>
                </div>
            )}
        </div>
    )
}
