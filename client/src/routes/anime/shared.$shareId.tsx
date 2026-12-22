import AnimeImage from "@/components/anime-image"
import AnimeQuickPreview from "@/components/anime-quick-preview"
import {getSharedListAsync} from "@/services/anime.service"
import {createFileRoute, Link} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"
import {MessageCircle, PlayIcon} from "lucide-react"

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
                <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-7">
                    {data.anime.map((anime) => (
                        <article key={anime.animeId} className="group min-w-0">
                            <div className="relative overflow-hidden rounded-xl bg-white/5 transition group-hover:scale-105">
                                <AnimeImage src={anime.imagePath} alt={anime.name} className="h-60 w-full object-cover" />
                                <AnimeQuickPreview animeId={anime.animeId} />
                                <div className="absolute bottom-0 left-0 right-0 h-16 bg-linear-to-t from-black/70 to-transparent" />
                            </div>
                            <Link
                                    to="/anime/watch/$id"
                                    params={{id: String(anime.animeId)}}
                                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2 text-xs font-semibold text-foreground transition hover:bg-accent/80">
                                    <PlayIcon className="size-3.5" /> Watch
                            </Link>
                            <div className="mt-2 flex min-h-8 items-start justify-between gap-2">
                                <div className="min-w-0 flex-1">
                                    <h2 className="line-clamp-2 text-sm text-foreground/90">{anime.name}</h2>
                                    <p className="mt-1 line-clamp-1 text-[10px] text-muted-foreground">From {data.title}</p>
                                </div>
                                <Link to="/anime/community" search={{animeId: String(anime.animeId), animeTitle: anime.name}} className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 px-2 py-1 text-[10px] text-foreground/70 transition hover:border-accent/50 hover:bg-accent/10 hover:text-accent">
                                    <MessageCircle className="size-3" /> Discuss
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
