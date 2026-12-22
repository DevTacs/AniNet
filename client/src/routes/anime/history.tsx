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
        <article className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
            <AnimeImage src={entry.imagePath} alt={entry.title} className="h-28 w-20 shrink-0 rounded-lg object-cover" />
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
                <h2 className="line-clamp-2 font-semibold">{entry.title}</h2>
                <p className="text-xs text-muted-foreground">
                    {entry.episodeNumber ? `Episode ${entry.episodeNumber}` : "Episode saved"}
                    {totalEpisodes ? ` of ${totalEpisodes}` : ""}
                </p>
                {episodeProgress !== null && (
                    <div className="w-full space-y-1.5">
                        <div className="flex justify-between text-[10px] text-muted-foreground">
                            <span>Episode progress</span>
                            <span>{Math.round(episodeProgress)}%</span>
                        </div>
                        <div
                            role="progressbar"
                            aria-label={`${entry.title} episode progress`}
                            aria-valuemin={0}
                            aria-valuemax={totalEpisodes ?? 100}
                            aria-valuenow={entry.episodeNumber ?? 0}
                            className="h-1.5 overflow-hidden rounded-full bg-white/10">
                            <div className="h-full rounded-full bg-accent" style={{width: `${episodeProgress}%`}} />
                        </div>
                    </div>
                )}
                <p className="text-xs text-muted-foreground">{new Date(entry.watchedAt).toLocaleDateString()}</p>
                <button
                    type="button"
                    className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-accent/80"
                    onClick={onResume}>
                    {entry.episodeNumber ? <Play /> : <RotateCcw />} Continue watching
                </button>
            </div>
        </article>
    )
}
