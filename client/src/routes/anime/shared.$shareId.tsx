import AnimeImage from "@/components/anime-image"
import {getSharedListAsync} from "@/services/anime.service"
import {createFileRoute, Link} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"
import {Play} from "lucide-react"

export const Route = createFileRoute("/anime/shared/$shareId")({component: SharedListPage})

function SharedListPage() {
    const {shareId} = Route.useParams()
    const {data, isLoading, isError} = useQuery({
        queryKey: ["shared-list", shareId],
        queryFn: () => getSharedListAsync(shareId),
    })

    if (isLoading) return <main className="p-10 text-center text-muted-foreground">Loading shared list…</main>
    if (isError || !data) return <main className="p-10 text-center">This shared list is unavailable.</main>

    return (
        <main className="mx-auto min-h-screen max-w-6xl space-y-6 p-6 lg:p-10">
            <header>
                <p className="text-sm text-muted-foreground">A list by {data.ownerName}</p>
                <h1 className="mt-1 text-3xl font-bold">{data.title}</h1>
                <p className="mt-2 text-sm text-muted-foreground">{data.anime.length} anime</p>
            </header>
            {data.anime.length ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {data.anime.map((anime) => (
                        <article key={anime.animeId} className="group flex min-h-52 gap-4 rounded-2xl border border-white/10 bg-linear-to-br from-white/[0.055] to-white/[0.02] p-4 shadow-sm transition hover:border-accent/35 hover:shadow-lg hover:shadow-accent/5">
                            <div className="relative aspect-[2/3] w-32 shrink-0 self-start overflow-hidden rounded-xl border border-white/10 bg-white/5 shadow-md">
                                <AnimeImage src={anime.imagePath} alt={anime.name} className="absolute inset-0 h-full w-full object-cover object-center" />
                            </div>
                            <div className="flex min-w-0 flex-1 flex-col items-start gap-2.5">
                                <h2 className="line-clamp-3 text-sm font-semibold leading-snug text-foreground transition group-hover:text-white">{anime.name}</h2>
                                <p className="text-xs text-muted-foreground">From {data.title}</p>
                                <Link
                                    to="/anime/watch/$id"
                                    params={{id: String(anime.animeId)}}
                                    className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-white shadow-sm shadow-accent/20 transition hover:brightness-110 active:scale-[0.98]">
                                    <Play className="size-4" /> Watch anime
                                </Link>
                            </div>
                        </article>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-white/10 p-6 text-sm text-muted-foreground">This list is empty.</p>
            )}
        </main>
    )
}
