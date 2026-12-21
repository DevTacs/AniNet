import AnimeImage from "@/components/anime-image"
import {getSharedListAsync} from "@/services/anime.service"
import {createFileRoute, Link} from "@tanstack/react-router"
import {useQuery} from "@tanstack/react-query"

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
                <div className="grid grid-cols-2 gap-5 md:grid-cols-4 lg:grid-cols-6">
                    {data.anime.map((anime) => (
                        <Link key={anime.animeId} to="/anime/watch/$id" params={{id: String(anime.animeId)}} className="group min-w-0">
                            <div className="overflow-hidden rounded-xl bg-white/5 transition group-hover:scale-[1.03]">
                                <AnimeImage src={anime.imagePath} alt={anime.name} className="h-60 w-full object-cover" />
                            </div>
                            <h2 className="mt-2 line-clamp-2 text-sm">{anime.name}</h2>
                        </Link>
                    ))}
                </div>
            ) : (
                <p className="rounded-xl border border-white/10 p-6 text-sm text-muted-foreground">This list is empty.</p>
            )}
        </main>
    )
}
