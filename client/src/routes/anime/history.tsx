import AnimeImage from "@/components/anime-image"
import {getAnimeByIdAsync, getWatchHistoryAsync, type WatchHistoryEntry} from "@/services/anime.service"
import {createFileRoute, useNavigate} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"
import {Play, RotateCcw} from "lucide-react"

export const Route = createFileRoute("/anime/history")({component: WatchHistoryPage})

function WatchHistoryPage() {
    const navigate = useNavigate()
    const {data = [], isLoading, isError} = useQuery({
        queryKey: ["watch-history"],
        queryFn: getWatchHistoryAsync,
    })

    const resume = (entry: WatchHistoryEntry) => {
        try {
            localStorage.setItem(`anime-${entry.animeId}-episode`, entry.episodeSrc)
        } catch {
            // Continue to the anime page even when storage is unavailable.
        }
        void navigate({to: "/anime/watch/$id", params: {id: String(entry.animeId)}})
    }

    return (
        <main className="mx-auto min-h-screen max-w-6xl space-y-6 p-6 lg:p-10">
            <header>
                <h1 className="text-2xl font-bold">Watch history</h1>
                <p className="mt-1 text-sm text-muted-foreground">Pick up where you left off.</p>
            </header>
            {isLoading ? (
                <p className="text-sm text-muted-foreground">Loading watch history…</p>
            ) : isError ? (
                <p className="rounded-xl border border-white/10 p-4 text-sm text-muted-foreground">Could not load watch history.</p>
            ) : data.length ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.map((entry) => (
                        <WatchHistoryCard key={entry._id} entry={entry} onResume={() => resume(entry)} />
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-white/10 p-5 text-sm text-muted-foreground">Your watch history will appear here after you start an episode.</p>
            )}
        </main>
    )
}

function WatchHistoryCard({
    entry,
    onResume,
}: {
    entry: WatchHistoryEntry
    onResume: () => void
}) {
    const {data: animeInfo} = useQuery({
        queryKey: ["anime", "history-progress", entry.animeId],
        queryFn: () => getAnimeByIdAsync(entry.animeId),
        enabled: !entry.totalEpisodes,
        staleTime: 30 * 60 * 1000,
        retry: false,
    })
    const totalEpisodes = entry.totalEpisodes ?? animeInfo?.epCount ?? null
    const episodeProgress = entry.episodeNumber && totalEpisodes
        ? Math.min(100, (entry.episodeNumber / totalEpisodes) * 100)
        : null

    return (
        <article className="group flex min-h-44 gap-4 rounded-2xl border border-white/10 bg-linear-to-br from-white/[0.055] to-white/[0.02] p-4 shadow-sm transition hover:border-accent/35 hover:shadow-lg hover:shadow-accent/5">
            <AnimeImage src={entry.imagePath} alt={entry.title} className="h-40 w-28 shrink-0 rounded-xl border border-white/10 object-cover shadow-md" />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5">
                <h2 className="line-clamp-2 text-sm font-semibold leading-snug text-foreground transition group-hover:text-white">{entry.title}</h2>
                <p className="text-xs font-medium text-foreground/75">
                    {entry.episodeNumber ? `Episode ${entry.episodeNumber}` : "Episode saved"}
                    {totalEpisodes ? ` of ${totalEpisodes}` : ""}
                </p>
                {episodeProgress !== null && (
                    <div className="w-full space-y-1.5">
                        <div className="flex justify-between text-[10px] font-medium text-muted-foreground">
                            <span>Episode progress</span>
                            <span className="text-foreground/75">{Math.round(episodeProgress)}%</span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label={`${entry.title} episode progress`}
                            aria-valuemin={0}
                            aria-valuemax={totalEpisodes ?? 100}
                            aria-valuenow={entry.episodeNumber ?? 0}
                            className="h-2 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-accent shadow-[0_0_10px_rgba(229,9,20,0.35)] transition-[width]" style={{width: `${episodeProgress}%`}} />
                        </div>
                    </div>
                )}
                <p className="text-[11px] text-muted-foreground">
                    Last watched {new Date(entry.watchedAt).toLocaleDateString(undefined, {month: "short", day: "numeric", year: "numeric"})}
                </p>
                <button
                    type="button"
                    className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-accent/20 transition hover:brightness-110 active:scale-[0.98]"
                    onClick={onResume}>
                    {entry.episodeNumber ? <Play /> : <RotateCcw />} Continue watching
                </button>
            </div>
        </article>
    )
}
