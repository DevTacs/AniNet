import {
    setAnimeWatchlistStatusAsync,
    checkBookmarkAsync,
    type WatchlistStatus,
} from "@/services/anime.service"
import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query"
import {Check, ListPlus, LoaderCircle} from "lucide-react"
import {useState} from "react"

const statuses: WatchlistStatus[] = ["plan-to-watch", "watching", "completed"]
const labels: Record<WatchlistStatus, string> = {
    "plan-to-watch": "Plan to watch",
    watching: "Watching",
    completed: "Completed",
}

export default function WatchlistButton({animeId}: {animeId: number}) {
    const queryClient = useQueryClient()
    const [optimisticStatus, setOptimisticStatus] = useState<WatchlistStatus | null>(null)
    const {data} = useQuery({
        queryKey: ["bookmark", String(animeId)],
        queryFn: () => checkBookmarkAsync(animeId),
        retry: false,
    })
    const mutation = useMutation({
        mutationFn: (status: WatchlistStatus) =>
            setAnimeWatchlistStatusAsync(animeId, status),
        onSuccess: async (_, status) => {
            setOptimisticStatus(status)
            await queryClient.invalidateQueries({
                queryKey: ["bookmark", String(animeId)],
            })
            await queryClient.invalidateQueries({queryKey: ["bookmarks"]})
        },
    })
    const currentStatus = optimisticStatus ?? data?.status ?? null
    const nextStatus = statuses[
        currentStatus ? (statuses.indexOf(currentStatus) + 1) % statuses.length : 0
    ]
    const statusColor =
        currentStatus === "watching"
            ? "border-sky-400/40 bg-sky-500/85 hover:bg-sky-500"
            : currentStatus === "completed"
              ? "border-emerald-400/40 bg-emerald-600/85 hover:bg-emerald-600"
              : currentStatus === "plan-to-watch"
                ? "border-amber-400/40 bg-amber-600/85 hover:bg-amber-600"
                : "border-white/15 bg-black/75 hover:bg-black"

    return (
        <button
            type="button"
            aria-label={currentStatus ? `Watchlist: ${labels[currentStatus]}. Set ${labels[nextStatus]}` : "Add to watchlist: Plan to watch"}
            title={currentStatus ? `Watchlist: ${labels[currentStatus]} · click for ${labels[nextStatus]}` : "Add to watchlist: Plan to watch"}
            disabled={mutation.isLoading}
            onClick={(event) => {
                event.stopPropagation()
                mutation.mutate(nextStatus)
            }}
            className={`absolute right-2 top-2 z-20 inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur disabled:opacity-60 ${statusColor}`}>
            {mutation.isLoading ? (
                <LoaderCircle className="size-3.5 animate-spin" />
            ) : currentStatus ? (
                <Check className="size-3.5" />
            ) : (
                <ListPlus className="size-3.5" />
            )}
            <span>{currentStatus ? labels[currentStatus] : "Watchlist"}</span>
        </button>
    )
}
