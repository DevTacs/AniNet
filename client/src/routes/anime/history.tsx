import AnimeImage from "@/components/anime-image"
import {Button} from "@/components/ui/button"
import {getWatchHistoryAsync, type WatchHistoryEntry} from "@/services/anime.service"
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
                        <article key={entry._id} className="flex gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-3">
                            <AnimeImage src={entry.imagePath} alt={entry.title} className="h-28 w-20 shrink-0 rounded-lg object-cover" />
                            <div className="flex min-w-0 flex-1 flex-col items-start">
                                <h2 className="line-clamp-2 font-semibold">{entry.title}</h2>
                                <p className="mt-1 text-xs text-muted-foreground">
                                    {entry.episodeNumber ? `Episode ${entry.episodeNumber}` : "Episode saved"}
                                </p>
                                <p className="mt-1 text-xs text-muted-foreground">{new Date(entry.watchedAt).toLocaleDateString()}</p>
                                <Button size="sm" className="mt-auto" onClick={() => resume(entry)}>
                                    {entry.episodeNumber ? <Play /> : <RotateCcw />} Continue watching
                                </Button>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-white/10 p-5 text-sm text-muted-foreground">Your watch history will appear here after you start an episode.</p>
            )}
        </main>
    )
}
